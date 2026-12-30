import { OAuth2Client } from "google-auth-library";
import { randomBytes } from "node:crypto";
const rand = () => randomBytes(32).toString("hex");
export function accounts(
  { app, db, one, run, env, issueSession, validState, pilotEmails = new Set() },
  client,
) {
  db.exec(`CREATE TABLE IF NOT EXISTS google_users(sub TEXT PRIMARY KEY,email TEXT UNIQUE);
 CREATE TABLE IF NOT EXISTS support(id INTEGER PRIMARY KEY,email TEXT NOT NULL, category TEXT,message TEXT,created INTEGER,reply TEXT,answered INTEGER);
 CREATE INDEX IF NOT EXISTS support_owner ON support(email,created);`);
  const ready = !!(
    env.GOOGLE_CLIENT_ID &&
    env.GOOGLE_CLIENT_SECRET &&
    env.APP_URL
  );
  const callback = env.APP_URL + "/api/google/callback";
  if (ready)
    client ||= new OAuth2Client(
      env.GOOGLE_CLIENT_ID,
      env.GOOGLE_CLIENT_SECRET,
      callback,
    );
  const pending = new Map();
  const path = "/api/google/callback";
  const cookie = {
    httpOnly: true,
    sameSite: "lax",
    secure: env.APP_URL?.startsWith("https://"),
    path,
  };
  const prune = () => {
    for (const [key, value] of pending)
      if (value.until < Date.now()) pending.delete(key);
  };
  setInterval(prune, 60000).unref();
  app.post("/api/google/start", async (q, r) => {
    if (!ready)
      return r.status(503).json({ error: "Google sign-in is not configured." });
    prune();
    if (pending.size >= 200)
      return r.status(429).json({ error: "Try again in a few minutes." });
    if (q.user)
      return r
        .status(409)
        .json({ error: "You’re already signed in. Refresh this page." });
    const profile = q.body.state || {};
    if (!validState(profile) || JSON.stringify(profile).length > 500000)
      return r.status(400).json({
        error:
          "Unable to import this profile. Export your progress in Settings, then sign in from a fresh browser profile.",
      });
    const state = rand(),
      binding = rand(),
      nonce = rand();
    const { codeVerifier, codeChallenge } =
      await client.generateCodeVerifierAsync();
    pending.set(state, {
      binding,
      nonce,
      profile,
      codeVerifier,
      until: Date.now() + 600000,
    });
    const url = client.generateAuthUrl({
      scope: ["openid", "email", "profile"],
      state,
      nonce,
      prompt: "select_account",
      code_challenge: codeChallenge,
      code_challenge_method: "S256",
    });
    r.cookie("bp_google", binding, { ...cookie, maxAge: 600000 }).json({ url });
  });
  app.get(path, async (q, r) => {
    const fail = (why = "retry") => r.redirect(303, "/app#Sign-in/" + why);
    const flow = pending.get(q.query.state);
    if (
      !ready ||
      !flow ||
      flow.binding !== q.cookies.bp_google ||
      flow.until < Date.now()
    )
      return fail();
    pending.delete(q.query.state);
    r.clearCookie("bp_google", cookie);
    if (q.user || typeof q.query.code !== "string") return fail();
    try {
      const { tokens } = await client.getToken({
        code: q.query.code,
        codeVerifier: flow.codeVerifier,
        redirect_uri: callback,
      });
      const ticket = await client.verifyIdToken({
        idToken: tokens.id_token,
        audience: env.GOOGLE_CLIENT_ID,
      });
      const claims = ticket.getPayload();
      if (
        !claims?.sub ||
        claims.nonce !== flow.nonce ||
        claims.email_verified !== true ||
        !claims.email
      )
        return fail();
      const email = claims.email.toLowerCase().trim();
      if (
        email === env.ADMIN_EMAIL ||
        one("SELECT 1 FROM admins WHERE email=?", email)
      )
        return fail("staff");
      if (pilotEmails.size && !pilotEmails.has(email))
        return fail("invitation");
      if (one("SELECT 1 FROM blocked WHERE email=?", email))
        return fail("blocked");
      const linked = one(
        "SELECT email FROM google_users WHERE sub=?",
        claims.sub,
      );
      if (linked && linked.email !== email) return fail("email");
      if (!linked) {
        if (one("SELECT 1 FROM users WHERE email=?", email))
          return fail("email");
        const profile = {
          ...flow.profile,
          tourSeen: false,
          name: String(claims.given_name || claims.name || "Learner").slice(
            0,
            35,
          ),
        };
        db.exec("BEGIN IMMEDIATE");
        try {
          run(
            "INSERT INTO users(email,salt,hash,state,revision) VALUES(?,?,?,?,?)",
            email,
            rand(),
            randomBytes(64),
            JSON.stringify(profile),
            rand(),
          );
          run("INSERT INTO google_users VALUES(?,?)", claims.sub, email);
          run("INSERT OR IGNORE INTO verified_emails VALUES(?)", email);
          run("DELETE FROM verify_codes WHERE email=?", email);
          db.exec("COMMIT");
        } catch (e) {
          db.exec("ROLLBACK");
          throw e;
        }
      }
      issueSession(q, r, email);
      r.redirect(303, "/app#Dashboard");
    } catch {
      return fail();
    }
  });
  return ready;
}
export function support({ app, db, one, run, info }) {
  app.get("/api/support", (q, r) => {
    const admin = info(q.user).admin;
    const rows = admin
      ? db
          .prepare(
            "SELECT * FROM support ORDER BY answered IS NOT NULL, id DESC LIMIT 200",
          )
          .all()
      : db
          .prepare(
            "SELECT * FROM support WHERE email=? ORDER BY id DESC LIMIT 50",
          )
          .all(q.user.email);
    r.json(rows);
  });
  app.post("/api/support", (q, r) => {
    const { category, message, id, reply } = q.body;
    if (id !== undefined) {
      if (!info(q.user).admin) return r.sendStatus(403);
      if (
        !Number.isSafeInteger(id) ||
        typeof reply !== "string" ||
        !reply.trim() ||
        reply.length > 3000
      )
        return r.status(400).json({ error: "Enter your reply." });
      if (
        !run(
          "UPDATE support SET reply=?,answered=? WHERE id=? AND answered IS NULL",
          reply.trim(),
          Date.now(),
          id,
        ).changes
      )
        return r
          .status(409)
          .json({ error: "Already answered or unavailable." });
    } else {
      if (
        !["Study question", "Account", "Technical issue", "Feedback"].includes(
          category,
        ) ||
        typeof message !== "string" ||
        message.trim().length < 8 ||
        message.length > 2000
      )
        return r
          .status(400)
          .json({ error: "Enter a topic and 8–2,000 characters." });
      if (
        one(
          "SELECT count(*) n FROM support WHERE email=? AND created>?",
          q.user.email,
          Date.now() - 86400000,
        ).n >= 5
      )
        return r
          .status(429)
          .json({ error: "You can send five messages per day." });
      run(
        "INSERT INTO support(email,category,message,created) VALUES(?,?,?,?)",
        q.user.email,
        category,
        message.trim(),
        Date.now(),
      );
    }
    r.json({ ok: true });
  });
}
