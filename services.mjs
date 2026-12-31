import { paths } from "./curriculum.js";
const lessonIds = new Set(
  paths.flatMap((row, i) => row.map((j) => i + "-" + j)),
);
import { randomBytes, createHash, timingSafeEqual } from "node:crypto";
import { newSalt, passwordHash } from "./password-hash.mjs";
import { passwordError } from "./password-policy.mjs";
const hash = (code) => createHash("sha256").update(code).digest("hex");

export function services({ app, db, run, one, env, stripe, info }) {
  db.exec(`
 CREATE TABLE IF NOT EXISTS resets(email TEXT PRIMARY KEY,digest TEXT,expires INTEGER);
 CREATE TABLE IF NOT EXISTS billing(email TEXT PRIMARY KEY,customer TEXT,subscription TEXT);
 CREATE TABLE IF NOT EXISTS reviews(id INTEGER PRIMARY KEY,email TEXT,question TEXT,reply TEXT,created TEXT);
 CREATE TABLE IF NOT EXISTS quotas(email TEXT,month TEXT,feature TEXT,n INTEGER,PRIMARY KEY(email,month,feature));
 CREATE TABLE IF NOT EXISTS ranking(email TEXT PRIMARY KEY,alias TEXT UNIQUE);
 `);
  const available = env.RESEND_API_KEY && env.MAIL_FROM && env.APP_URL;
  app.post("/api/recover", async (q, r) => {
    if (!available)
      return r.status(503).json({ error: "Recovery mail is not configured." });
    const email = String(q.body.email).toLowerCase().trim();
    if (
      one(
        "SELECT email FROM users WHERE email=? AND NOT EXISTS (SELECT 1 FROM google_users WHERE email=users.email)",
        email,
      )
    ) {
      const code = randomBytes(32).toString("hex");
      const digest = hash(code);
      run("DELETE FROM resets WHERE expires<=?", Date.now());
      run(
        "INSERT OR REPLACE INTO resets VALUES(?,?,?)",
        email,
        digest,
        Date.now() + 900000,
      );
      const url = new URL("/app", env.APP_URL);
      url.hash = "Recover/" + code;
      await fetch("https://api.resend.com/emails", {
        method: "POST",
        signal: AbortSignal.timeout(10000),
        headers: {
          Authorization: "Bearer " + env.RESEND_API_KEY,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: env.MAIL_FROM,
          to: [email],
          subject: "Reset your BandPilot password",
          text:
            "This link expires in 15 minutes. Ignore this email if you did not request a reset.\n" +
            url.href,
        }),
      })
        .then((response) => {
          if (!response.ok) throw Error();
        })
        .catch(() => {
          run("DELETE FROM resets WHERE email=? AND digest=?", email, digest);
          console.error("Password reset email unavailable");
        });
    }
    r.json({});
  });
  app.post("/api/reset", async (q, r) => {
    const { code, password } = q.body;
    if (typeof code !== "string")
      return r.status(400).json({ error: "Invalid reset link." });
    const problem = passwordError(password, q.body.confirmPassword);
    if (problem) return r.status(400).json({ error: problem });
    const record = one(
      "SELECT * FROM resets WHERE digest=? AND expires>? AND NOT EXISTS (SELECT 1 FROM google_users WHERE email=resets.email)",
      hash(code),
      Date.now(),
    );
    if (!record)
      return r
        .status(400)
        .json({ error: "This link is invalid or has expired." });
    const salt = newSalt(),
      key = await passwordHash(password, salt);
    db.exec("BEGIN IMMEDIATE");
    try {
      if (
        !run(
          "DELETE FROM resets WHERE digest=? AND expires>?",
          record.digest,
          Date.now(),
        ).changes
      ) {
        db.exec("ROLLBACK");
        return r
          .status(409)
          .json({ error: "This link was already used or has expired." });
      }
      run(
        "UPDATE users SET salt=?,hash=? WHERE email=?",
        salt,
        key,
        record.email,
      );
      run("DELETE FROM sessions WHERE email=?", record.email);
      db.exec("COMMIT");
    } catch (error) {
      db.exec("ROLLBACK");
      throw error;
    }
    r.clearCookie("sid").json({});
  });
  app.use("/api", (q, r, next) =>
    q.user ||
    (env.LOCAL_AI === "1" &&
      env.ALLOW_GUEST_AI === "1" &&
      ["/ai", "/grade", "/voice"].includes(q.path))
      ? next()
      : r.status(401).json({ error: "Please sign in." }),
  );
  app.get("/api/sessions", (q, r) => {
    const others = one(
      "SELECT count(*) n FROM sessions WHERE email=? AND token<>? AND expires>?",
      q.user.email,
      q.cookies.sid,
      Date.now(),
    ).n;
    r.json({ others });
  });
  app.post("/api/sessions", (q, r) => {
    if (q.body.action !== "revokeOthers")
      return r.status(400).json({ error: "Choose a session action." });
    const result = run(
      "DELETE FROM sessions WHERE email=? AND token<>?",
      q.user.email,
      q.cookies.sid,
    );
    r.json({ others: 0, revoked: result.changes });
  });
  app.post("/api/portal", async (q, r) => {
    const item = one(
      "SELECT customer FROM billing WHERE email=?",
      q.user.email,
    );
    if (!stripe || !item)
      return r.status(400).json({ error: "No billing account yet." });
    const session = await stripe.billingPortal.sessions.create({
      customer: item.customer,
      return_url: env.APP_URL + "/app#Plans",
    });
    r.json({ url: session.url });
  });
  app.post("/api/remove", async (q, r) => {
    const { email, plan, salt } = q.user;
    if (plan !== "Free")
      return r.status(409).json({
        error:
          "Cancel your subscription and wait for the paid period to end first.",
      });
    if (info(q.user).googleUser) {
      if (
        q.body.confirmEmail?.toString().trim().toLowerCase() !== email ||
        !one(
          "SELECT 1 FROM sessions WHERE token=? AND email=? AND expires>?",
          q.cookies.sid,
          email,
          Date.now() + 14 * 86400000 - 300000,
        )
      )
        return r.status(401).json({
          error: "Sign in again and confirm your email within five minutes.",
        });
    } else if (
      !timingSafeEqual(
        q.user.hash,
        await passwordHash(String(q.body.password), salt),
      )
    )
      return r.status(401).json({ error: "Check your password." });
    db.exec("BEGIN");
    try {
      for (let table of [
        "staff_codes",
        "support",
        "google_users",
        "admins",
        "blocked",
        "verified_emails",
        "verify_codes",
        "users",
        "resets",
        "reviews",
        "sessions",
        "attempts",
        "billing",
        "quotas",
        "ranking",
      ])
        run("DELETE FROM " + table + " WHERE email=?", email);
      run(
        "UPDATE admin_events SET email='Deleted account' WHERE email=?",
        email,
      );
      run(
        "UPDATE admin_events SET actor='Deleted account' WHERE actor=?",
        email,
      );
      run("UPDATE reviews SET reviewer=NULL WHERE reviewer=?", email);
      db.exec("COMMIT");
    } catch (e) {
      db.exec("ROLLBACK");
      throw e;
    }
    r.clearCookie("sid").json({});
  });
  const timings = [];
  app.use(["/api/ai", "/api/grade", "/api/voice"], (q, r, next) => {
    if (q.method !== "POST" || q.path !== "/") return r.sendStatus(404);
    const started = performance.now();
    r.once("finish", () => {
      timings.push({
        ms: Math.round(performance.now() - started),
        failed: r.statusCode >= 400 || !!r.locals.aiFailure,
      });
      if (timings.length > 100) timings.shift();
    });
    if (env.LOCAL_AI === "1" || (!env.GROQ_API_KEY && !env.OPENAI_API_KEY))
      return next();
    const feature = q.baseUrl.split("/").pop(),
      tier = info(q.user).pay ? q.user.plan : "Pro";
    const cap = {
      Free: { ai: 10, grade: 2, voice: 15 },
      Pro: { ai: 300, grade: 40, voice: 180 },
      Premium: { ai: 900, grade: 100, voice: 450 },
    }[tier][feature];
    const keys = [q.user.email, new Date().toISOString().slice(0, 7), feature];
    if (
      (one(
        "SELECT n FROM quotas WHERE email=? AND month=? AND feature=?",
        ...keys,
      )?.n || 0) >= cap
    )
      return r
        .status(429)
        .json({ error: "Monthly " + feature + " allowance used." });
    run(
      "INSERT INTO quotas VALUES(?,?,?,1) ON CONFLICT DO UPDATE SET n=n+1",
      ...keys,
    );
    r.on("finish", () => {
      if (r.statusCode >= 400 || r.locals.aiFailure)
        run(
          "UPDATE quotas SET n=max(0,n-1) WHERE email=? AND month=? AND feature=?",
          ...keys,
        );
    });
    next();
  });
  const columns = db
    .prepare("pragma table_info(reviews)")
    .all()
    .map((x) => x.name);
  for (const field of ["skill", "estimate", "rating", "reviewer", "updated"])
    if (!columns.includes(field))
      db.exec(
        "ALTER TABLE reviews ADD COLUMN " +
          field +
          " " +
          (field === "reviewer" ? "TEXT" : "REAL"),
      );
  app.get("/api/reviews", (q, r) =>
    r.json(
      info(q.user).admin
        ? db
            .prepare(
              "SELECT id,question,reply,created,skill,estimate,rating,updated FROM reviews ORDER BY reply IS NOT NULL,estimate IS NOT NULL,id DESC LIMIT 200",
            )
            .all()
        : db
            .prepare(
              "SELECT id,question,reply,created,skill,estimate,rating,updated FROM reviews WHERE email=? ORDER BY id DESC LIMIT 30",
            )
            .all(q.user.email),
    ),
  );
  app.post("/api/reviews", (q, r) => {
    let { id, reply, question } = q.body;
    if (id && info(q.user).admin && typeof reply === "string" && reply.trim()) {
      const rating = q.body.rating ? Number(q.body.rating) : null;
      if (
        rating !== null &&
        (!Number.isInteger(rating * 2) || rating < 1 || rating > 9)
      )
        return r
          .status(400)
          .json({ error: "Use a half band between 1 and 9." });
      if (
        !run(
          "UPDATE reviews SET reply=?,rating=?,reviewer=?,updated=? WHERE id=? AND reply IS NULL",
          reply.trim().slice(0, 6000),
          rating,
          q.user.email,
          Date.now(),
          id,
        ).changes
      )
        return r
          .status(409)
          .json({ error: "Review already completed or unavailable." });
    } else if (
      env.ADMIN_EMAIL &&
      typeof question === "string" &&
      question.trim() &&
      (!info(q.user).pay || q.user.plan === "Premium")
    ) {
      if (
        one(
          "SELECT count(*) n FROM reviews WHERE email=? AND created>=date('now','start of month')",
          q.user.email,
        ).n >= 2
      )
        return r
          .status(429)
          .json({ error: "Two reviews per month are included." });
      run(
        "INSERT INTO reviews(email,question,created,skill,estimate) VALUES(?,?,date('now'),?,?)",
        q.user.email,
        question.slice(0, 10000),
        [2, 3].includes(q.body.skill) ? q.body.skill : null,
        typeof q.body.estimate === "number" &&
          q.body.estimate >= 1 &&
          q.body.estimate <= 9
          ? q.body.estimate
          : null,
      );
    } else return r.status(403).json({ error: "Review access unavailable." });
    r.json({});
  });
  app.post("/api/ranking", (q, r) => {
    const alias = String(q.body.alias || "").trim();
    if (!alias) run("DELETE FROM ranking WHERE email=?", q.user.email);
    else {
      if (!/^[a-zA-Z0-9_]{3,20}$/.test(alias))
        return r
          .status(400)
          .json({ error: "Use 3–20 letters, numbers or underscores." });
      if (
        one(
          "SELECT alias FROM ranking WHERE lower(alias)=lower(?) AND email<>?",
          alias,
          q.user.email,
        )
      )
        return r.status(409).json({ error: "That nickname is taken." });
      run(
        "INSERT INTO ranking VALUES(?,?) ON CONFLICT(email) DO UPDATE SET alias=excluded.alias",
        q.user.email,
        alias,
      );
    }
    r.json({});
  });
  app.get("/api/ranking", (q, r) => {
    const list = db
      .prepare(
        "SELECT alias,users.email,state FROM ranking JOIN users USING(email) WHERE users.email NOT IN (SELECT email FROM blocked)",
      )
      .all()
      .map((x) => {
        const progress = JSON.parse(x.state);
        const done = Array.isArray(progress?.done) ? progress.done : [];
        return {
          alias: x.alias,
          points: new Set(done.filter((v) => lessonIds.has(v))).size * 10,
        };
      })
      .sort((a, b) => b.points - a.points || a.alias.localeCompare(b.alias))
      .slice(0, 25);
    r.json({
      list,
      alias: one("SELECT alias FROM ranking WHERE email=?", q.user.email)
        ?.alias,
    });
  });
  app.get("/api/metrics", (q, r) => {
    if (!info(q.user).admin) return r.sendStatus(403);
    r.json({
      aiHealth: {
        requests: timings.length,
        failed: timings.filter((x) => x.failed).length,
        p95:
          timings.map((x) => x.ms).sort((a, b) => a - b)[
            Math.ceil(timings.length * 0.95) - 1
          ] ?? null,
      },
      students: one("SELECT count(*) n FROM users").n,
      paid: one("SELECT count(*) n FROM users WHERE plan!='Free'").n,
      pending: one("SELECT count(*) n FROM reviews WHERE reply IS NULL").n,
      usage: db
        .prepare(
          "SELECT feature,sum(n) n FROM quotas WHERE month=strftime('%Y-%m','now') GROUP BY feature",
        )
        .all(),
    });
  });
}
