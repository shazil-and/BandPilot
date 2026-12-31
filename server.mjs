import { accounts, support } from "./accounts.mjs";
import { publicPages } from "./seo.mjs";
import { identity } from "./identity.mjs";
import { manage } from "./admin.mjs";
import { services } from "./services.mjs";
import { aiRoutes, isReady, localEnabled } from "./ai.mjs";
import express from "express";
import cookieParser from "cookie-parser";
import { DatabaseSync } from "node:sqlite";
import { randomBytes, timingSafeEqual } from "node:crypto";
import { newSalt, passwordHash } from "./password-hash.mjs";
import { passwordError } from "./password-policy.mjs";
import Stripe from "stripe";
import compression from "compression";
import { existsSync, statfsSync } from "node:fs";
import { resolve, sep } from "node:path";
const production = process.env.NODE_ENV === "production";
const origin = process.env.APP_URL;
const dev = process.argv.includes("--dev");
const hostedAuth = process.env.HOSTED_AUTH;
const googleOnly = hostedAuth === "google";
if (hostedAuth !== undefined) {
  if (!["email", "google"].includes(hostedAuth))
    throw Error("Use HOSTED_AUTH=email or google.");
  if (googleOnly) {
    if (
      !process.env.GOOGLE_CLIENT_ID?.trim() ||
      !process.env.GOOGLE_CLIENT_SECRET?.trim() ||
      !origin
    )
      throw Error(
        "Google learner sign-in requires a client ID, secret and APP_URL.",
      );
    if (process.env.RESEND_API_KEY || process.env.MAIL_FROM)
      throw Error("Use email mode when enabling mail.");
    if (process.env.ADMIN_EMAIL && !process.env.ADMIN_TOTP_SECRET)
      throw Error("Staff accounts require an authenticator.");
    if (process.env.ADMIN_INVITE && process.env.ADMIN_INVITE.length < 32)
      throw Error("Use a strong administrator invitation.");
  } else if (process.env.PILOT_EMAILS?.trim())
    throw Error("Remove PILOT_EMAILS before enabling email registration.");
  process.env.VERIFY_EMAIL = googleOnly ? "0" : "1";
}
const hops = Number(process.env.TRUST_PROXY_HOPS || 0);
if (!Number.isInteger(hops) || hops < 0 || hops > 10)
  throw Error("Invalid TRUST_PROXY_HOPS");
if (production) {
  for (const [first, second] of [
    ["GOOGLE_CLIENT_ID", "GOOGLE_CLIENT_SECRET"],
    ["STRIPE_SECRET_KEY", "STRIPE_WEBHOOK_SECRET"],
    ["RESEND_API_KEY", "MAIL_FROM"],
  ]) {
    if (!!process.env[first]?.trim() !== !!process.env[second]?.trim())
      throw Error(
        "Configure both " + first + " and " + second + " or leave both unset.",
      );
  }
  if (process.env.ADMIN_EMAIL && !process.env.ADMIN_TOTP_SECRET)
    throw Error("Production administrators require MFA.");

  if (
    dev ||
    !origin?.startsWith("https://") ||
    !URL.canParse(origin) ||
    new URL(origin).origin !== origin
  )
    throw Error(
      "Production requires a built app and an HTTPS APP_URL origin without trailing slash.",
    );
  if (process.env.ALLOW_GUEST_AI === "1")
    throw Error("Disable guest AI in production.");
  const path = resolve(process.env.DB_FILE || "students.sqlite");
  if (
    process.env.DB_FILE === ":memory:" ||
    ["public", "dist"].some((folder) => path.startsWith(resolve(folder) + sep))
  )
    throw Error("Use a persistent private database location.");
  if (!existsSync("dist/index.html")) throw Error("Run npm run build first.");
}
process.umask(0o077);
const app = express(),
  db = new DatabaseSync(process.env.DB_FILE || "students.sqlite"),
  env = process.env,
  random = () => randomBytes(24).toString("hex"),
  stripe = env.STRIPE_SECRET_KEY ? new Stripe(env.STRIPE_SECRET_KEY) : null;
db.exec(
  "PRAGMA busy_timeout=5000; PRAGMA journal_mode=WAL; PRAGMA foreign_keys=ON",
);
db.exec(
  'CREATE TABLE IF NOT EXISTS users(email TEXT PRIMARY KEY,salt TEXT,hash BLOB,state TEXT,plan TEXT DEFAULT "Free"); CREATE TABLE IF NOT EXISTS sessions(token TEXT PRIMARY KEY,email TEXT,expires INTEGER); CREATE TABLE IF NOT EXISTS content(id INTEGER PRIMARY KEY,title TEXT,body TEXT,status TEXT)',
);
// Existing databases receive a unique token per profile. Only a matching
// token can replace the snapshot, including when another tab changes account.
if (
  !db
    .prepare("PRAGMA table_info(users)")
    .all()
    .some((x) => x.name === "revision")
)
  db.exec("ALTER TABLE users ADD COLUMN revision TEXT");
if (
  !db
    .prepare("PRAGMA table_info(users)")
    .all()
    .some((x) => x.name === "previous_revision")
)
  db.exec("ALTER TABLE users ADD COLUMN previous_revision TEXT");
db.exec(
  "UPDATE users SET revision=lower(hex(randomblob(24))) WHERE revision IS NULL",
);
const one = (q, ...p) => db.prepare(q).get(...p),
  run = (q, ...p) => db.prepare(q).run(...p);
db.exec(
  "CREATE TABLE IF NOT EXISTS admins(email TEXT PRIMARY KEY); CREATE TABLE IF NOT EXISTS blocked(email TEXT PRIMARY KEY); CREATE TABLE IF NOT EXISTS admin_events(id INTEGER PRIMARY KEY, actor TEXT,email TEXT,action TEXT,at INTEGER); CREATE INDEX IF NOT EXISTS session_email ON sessions(email)",
);
env.ADMIN_EMAIL = (env.ADMIN_EMAIL || "").trim().toLowerCase();
const authorizeLogin = identity(db, env, run, one);
if (
  !db
    .prepare("PRAGMA table_info(sessions)")
    .all()
    .some((x) => x.name === "mfa")
)
  db.exec("ALTER TABLE sessions ADD COLUMN mfa INTEGER DEFAULT 0");
if (env.ADMIN_TOTP_SECRET)
  run("DELETE FROM sessions WHERE email=? AND mfa=0", env.ADMIN_EMAIL);
if (env.VERIFY_EMAIL === "1")
  run(
    "DELETE FROM sessions WHERE email NOT IN (SELECT email FROM verified_emails)",
  );
db.exec("CREATE INDEX IF NOT EXISTS session_expiry ON sessions(expires)");
const expire = () => run("DELETE FROM sessions WHERE expires<=?", Date.now());
expire();
setInterval(expire, 3600000).unref();
app.set("trust proxy", hops);
app.disable("x-powered-by");
app.enable("strict routing");
app.enable("case sensitive routing");
app.use((q, r, next) => {
  r.set({
    "X-Content-Type-Options": "nosniff",
    "X-Permitted-Cross-Domain-Policies": "none",
    "Cross-Origin-Resource-Policy": "same-origin",
    "Referrer-Policy": "strict-origin-when-cross-origin",
    "Permissions-Policy": "microphone=(self), camera=(), geolocation=()",
  });
  if (production)
    r.set({
      "X-Frame-Options": "DENY",
      "Strict-Transport-Security": "max-age=31536000",
    });
  if (!dev)
    r.set(
      "Content-Security-Policy",
      "default-src 'self'; font-src 'self' data:; connect-src 'self' blob:; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; media-src 'self' blob: data:; object-src 'none'; base-uri 'none'; form-action 'self'" +
        (production ? "; frame-ancestors 'none'" : ""),
    );
  next();
});
const totals = { requests: 0, failures: 0, ms: 0 };
function capacity() {
  if (env.DB_FILE === ":memory:") return true;
  const { bavail, bsize } = statfsSync(env.DB_FILE || "students.sqlite");
  return bavail * bsize >= 64 * 1024 * 1024;
}
function ready() {
  try {
    one("SELECT revision FROM content LIMIT 1");
    one("SELECT revision FROM users LIMIT 1");
    return (
      capacity() &&
      (dev ||
        ["dist/index.html", "dist/assets", "dist/audio"].every((path) =>
          existsSync(path),
        ))
    );
  } catch {
    return false;
  }
}
app.get("/readyz", (q, r) => {
  const ok = ready();
  r.set("Cache-Control", "no-store")
    .status(ok ? 200 : 503)
    .json({ status: ok ? "ok" : "unavailable" });
});
app.locals.metrics = () => ({
  ready: ready(),
  requests: totals.requests,
  failures: totals.failures,
  average: Math.round(totals.ms / Math.max(1, totals.requests)),
});
app.use("/api", (q, r, next) => {
  const start = performance.now();
  r.once("finish", () => {
    totals.requests++;
    if (r.statusCode >= 500) totals.failures++;
    totals.ms += performance.now() - start;
  });
  next();
});
app.get("/healthz", (q, r) => {
  r.set("Cache-Control", "no-store");
  one("SELECT count(*) AS n FROM sqlite_master");
  if (!dev && !existsSync("dist/index.html"))
    return r.status(503).json({ status: "building" });
  r.json({ status: "ok" });
});
app.use("/api", (q, r, next) => {
  r.set("Cache-Control", "no-store");
  if (q.method !== "GET" && q.method !== "HEAD") {
    const origin = q.get("Origin");
    if (
      q.get("Sec-Fetch-Site") === "cross-site" ||
      (origin &&
        (env.APP_URL
          ? origin !== new URL(env.APP_URL).origin
          : q.get("Sec-Fetch-Site") !== "same-origin" &&
            !["http://" + q.get("host"), "https://" + q.get("host")].includes(
              origin,
            )))
    )
      return r.status(403).json({ error: "Invalid request origin." });
  }
  next();
});
if (stripe && env.STRIPE_WEBHOOK_SECRET)
  app.post(
    "/webhook",
    express.raw({ type: "application/json" }),
    (req, res) => {
      let e = stripe.webhooks.constructEvent(
          req.body,
          req.headers["stripe-signature"],
          env.STRIPE_WEBHOOK_SECRET,
        ),
        obj = e.data.object;
      if (
        e.type.startsWith("customer.subscription.") &&
        obj.metadata.email &&
        ["Pro", "Premium"].includes(obj.metadata.plan)
      ) {
        run(
          "INSERT OR REPLACE INTO billing VALUES(?,?,?)",
          obj.metadata.email,
          obj.customer,
          obj.id,
        );
        run(
          "UPDATE users SET plan=? WHERE email=?",
          ["active", "trialing"].includes(obj.status)
            ? obj.metadata.plan
            : "Free",
          obj.metadata.email,
        );
      }
      res.sendStatus(200);
    },
  );
app.use(cookieParser());
const limits = new Map();
setInterval(() => {
  for (const [key, v] of limits) if (v.until <= Date.now()) limits.delete(key);
}, 60000).unref();
app.use("/api", (q, r, next) => {
  if (q.method !== "POST") return next();
  if (!q.is("application/json")) return r.sendStatus(415);
  if (
    [
      "/register",
      "/reset",
      "/recover",
      "/remove",
      "/sessions",
      "/login",
      "/admin",
      "/editor",
      "/google/start",
      "/support",
      "/ai",
      "/grade",
      "/voice",
      "/checkout",
      "/portal",
    ].includes(q.path)
  ) {
    const key = q.ip + ":" + q.path;
    const now = Date.now();
    let limit = limits.get(key);
    if (!limit || limit.until <= now) {
      limit = { count: 0, until: now + 60000 };
      limits.set(key, limit);
    }
    if (++limit.count > 25)
      return r
        .set("Retry-After", String(Math.ceil((limit.until - now) / 1000)))
        .status(429)
        .json({ error: "Try again in a minute." });
  }
  next();
});
app.use(
  [
    "/api/login",
    "/api/admin",
    "/api/recover",
    "/api/reset",
    "/api/remove",
    "/api/sessions",
  ],
  express.json({ limit: "8kb" }),
);
app.use("/api/support", express.json({ limit: "24kb" }));
app.use("/api/editor", express.json({ limit: "256kb" }));
app.use("/api/voice", express.json({ limit: "6mb" }));
app.use("/api", express.json({ limit: "2mb" }), (q, r, next) => {
  if (
    q.method === "POST" &&
    (!q.body || Array.isArray(q.body) || typeof q.body !== "object")
  )
    return r.status(400).json({ error: "Expected a JSON object." });
  q.user = one(
    "SELECT users.* FROM users JOIN sessions USING(email) WHERE token=? AND expires>? AND users.email NOT IN (SELECT email FROM blocked)",
    q.cookies.sid || "",
    Date.now(),
  );
  next();
});
function validState(s) {
  return (
    s &&
    typeof s === "object" &&
    !Array.isArray(s) &&
    !["role", "admin", "password", "confirmPassword", "hash", "salt"].some(
      (k) => Object.hasOwn(s, k),
    ) &&
    [
      "history",
      "savedResources",
      "done",
      "saved",
      "mistakes",
      "log",
      "next",
      "ratings",
      "scores",
      "books",
    ].every((k) => !(k in s) || Array.isArray(s[k])) &&
    [
      "days",
      "words",
      "ruleReviews",
      "lessonWork",
      "drafts",
      "paperByTrack",
      "paperScores",
      "paperSelf",
    ].every(
      (k) =>
        !(k in s) || (s[k] && typeof s[k] === "object" && !Array.isArray(s[k])),
    ) &&
    (!s.history ||
      (s.history.length <= 150 &&
        s.history.every(
          (v) =>
            v &&
            typeof v.text === "string" &&
            typeof v.key === "string" &&
            Number.isFinite(v.at),
        ))) &&
    (s.scores === undefined ||
      (Array.isArray(s.scores) &&
        s.scores.length <= 4 &&
        s.scores.every(
          (x) => x === null || (Number.isFinite(x) && x >= 0 && x <= 9),
        ))) &&
    (s.dictionary === undefined ||
      (Array.isArray(s.dictionary) &&
        s.dictionary.length <= 2500 &&
        s.dictionary.every(
          (word) => typeof word === "string" && word.length <= 256,
        ))) &&
    (s.target === undefined ||
      (typeof s.target === "number" &&
        s.target >= 4 &&
        s.target <= 9 &&
        Number.isInteger(s.target * 2))) &&
    (s.track === undefined ||
      ["Academic", "General Training"].includes(s.track)) &&
    (s.budget === undefined ||
      [15, 30, 45, 60, 90, 120, 180].includes(s.budget)) &&
    (s.focus === undefined ||
      (Number.isInteger(s.focus) && s.focus >= 0 && s.focus <= 3)) &&
    (s.placement == null ||
      (Array.isArray(s.placement.points) &&
        s.placement.points.length === 4 &&
        s.placement.points.every(
          (x) => Number.isInteger(x) && x >= 0 && x <= 5,
        ) &&
        typeof s.placement.date === "string")) &&
    (s.placementDraft == null ||
      (Number.isInteger(s.placementDraft.step) &&
        s.placementDraft.step >= 0 &&
        s.placementDraft.step <= 4 &&
        Array.isArray(s.placementDraft.answers) &&
        s.placementDraft.answers.length === 4 &&
        s.placementDraft.answers.every(Array.isArray) &&
        typeof s.placementDraft.writing === "string" &&
        s.placementDraft.goals &&
        typeof s.placementDraft.goals === "object")) &&
    (!("name" in s) || typeof s.name === "string")
  );
}
const pilotEmails = new Set(
  googleOnly && env.PILOT_EMAILS?.trim()
    ? env.PILOT_EMAILS.split(",").map((v) => v.trim().toLowerCase())
    : [],
);
if (
  [...pilotEmails].some(
    (e) => !/^\S+@\S+\.\S+$/.test(e) || e === env.ADMIN_EMAIL,
  )
)
  throw Error(
    "Use a comma-separated list of learner emails distinct from staff.",
  );
const google = accounts({
  app,
  db,
  one,
  run,
  env,
  issueSession,
  validState,
  pilotEmails,
});
if (googleOnly) {
  // A pilot list change must also apply to sessions created before the restart.
  const signedIn = db.prepare("SELECT DISTINCT email FROM sessions").all();
  for (const { email } of signedIn) {
    if (
      email === env.ADMIN_EMAIL &&
      one("SELECT 1 FROM admins WHERE email=?", email)
    )
      continue;
    if (
      !one("SELECT 1 FROM google_users WHERE email=?", email) ||
      (pilotEmails.size && !pilotEmails.has(email))
    )
      run("DELETE FROM sessions WHERE email=?", email);
  }
}
const isOwner = (u) =>
  !!u &&
  u.email === env.ADMIN_EMAIL &&
  !!one("SELECT email FROM admins WHERE email=?", u.email);
const info = (u) => {
  const admin = isOwner(u);
  return {
    google,
    googleOnly,
    googleUser:
      !!u && !!one("SELECT 1 FROM google_users WHERE email=?", u.email),
    contactEmail: /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(env.CONTACT_EMAIL || "")
      ? env.CONTACT_EMAIL
      : null,
    production,
    email: u?.email,
    plan: u?.plan || "Free",
    admin,
    role: !u ? "guest" : admin ? "admin" : "learner",
    verifyEmail: env.VERIFY_EMAIL === "1",
    staffMfa: !!env.ADMIN_TOTP_SECRET,
    provider: localEnabled(env)
      ? "Local AI"
      : env.GROQ_API_KEY
        ? "Groq"
        : env.OPENAI_API_KEY
          ? "OpenAI"
          : "Offline",
    ai: localEnabled(env) || !!(env.GROQ_API_KEY || env.OPENAI_API_KEY),
    guestAI: localEnabled(env) && env.ALLOW_GUEST_AI === "1",
    localAI: localEnabled(env),
    reviews: !!env.ADMIN_EMAIL,
    mail: !!(env.RESEND_API_KEY && env.MAIL_FROM && env.APP_URL),
    pay: !!(stripe && env.STRIPE_WEBHOOK_SECRET && env.APP_URL),
    revision: u?.revision,
    state: u ? JSON.parse(u.state) : null,
  };
};
app.get("/api/me", async (q, r) =>
  r.json({ ...info(q.user), ai: await isReady(env), serverTime: Date.now() }),
);
app.post(["/api/register", "/api/login"], async (q, r) => {
  let { email, password, state } = q.body;
  if (state !== undefined && !validState(state))
    return r.status(400).json({ error: "Invalid learner profile." });
  email = typeof email === "string" ? email.trim().toLowerCase() : "";
  if (googleOnly && (!env.ADMIN_EMAIL || email !== env.ADMIN_EMAIL))
    return r
      .status(403)
      .json({ error: "Use Continue with Google for learner accounts." });
  if (
    !/^\S+@\S+\.\S+$/.test(email) ||
    typeof password !== "string" ||
    (q.path === "/api/login" && password.length < 8) ||
    password.length > 512 ||
    email.length > 254
  )
    return r
      .status(400)
      .json({ error: "Enter a valid email address and password." });
  if (q.path === "/api/register") {
    const name = typeof q.body.name === "string" ? q.body.name.trim() : "";
    if (!name || name.length > 35 || /[\p{Cc}]/u.test(name))
      return r
        .status(400)
        .json({ error: "Enter your name (up to 35 characters)." });
    if (!/^[^@\s]+@[^@\s.]+(?:\.[^@\s.]+)+$/.test(email))
      return r.status(400).json({ error: "Enter a valid email address." });
    if ("role" in q.body || "admin" in q.body)
      return r
        .status(400)
        .json({ error: "Account roles are assigned by the server." });
    const problem = passwordError(password, q.body.confirmPassword);
    if (problem) return r.status(400).json({ error: problem });
    state = { ...state, name };
  }
  const u = one("SELECT * FROM users WHERE email=?", email),
    salt = u?.salt || newSalt(),
    hash = await passwordHash(password, salt);
  if (q.path === "/api/register") {
    if (
      u ||
      one("SELECT email FROM users WHERE email=?", email) ||
      (email === env.ADMIN_EMAIL &&
        (!env.ADMIN_INVITE || q.body.invite !== env.ADMIN_INVITE))
    )
      return r
        .status(409)
        .json({ error: "Email unavailable or invitation required." });
    if (!(await authorizeLogin(q, r, email))) return;
    if (one("SELECT 1 FROM users WHERE email=?", email))
      return r.status(409).json({ error: "Account already registered." });
    run(
      "INSERT INTO users(email,salt,hash,state,revision) VALUES(?,?,?,?,?)",
      email,
      salt,
      hash,
      JSON.stringify(state || {}),
      random(),
    );
    if (email === env.ADMIN_EMAIL) run("INSERT INTO admins VALUES(?)", email);
  } else if (
    !u ||
    !u.hash ||
    u.hash.length !== hash.length ||
    !timingSafeEqual(hash, u.hash) ||
    one("SELECT 1 FROM google_users WHERE email=?", email) ||
    !one("SELECT email FROM users WHERE email=? AND salt=?", email, salt)
  )
    return r.status(401).json({ error: "Check your email and password." });
  if (q.path === "/api/login" && !(await authorizeLogin(q, r, email))) return;
  if (env.VERIFY_EMAIL === "1") {
    run("INSERT OR IGNORE INTO verified_emails VALUES(?)", email);
    run("DELETE FROM verify_codes WHERE email=?", email);
  }
  if (one("SELECT email FROM blocked WHERE email=?", email))
    return r.status(403).json({ error: "This account is suspended." });
  issueSession(q, r, email);
  r.json({
    ...info(one("SELECT * FROM users WHERE email=?", email)),
    serverTime: Date.now(),
  });
});
function issueSession(q, r, email) {
  run(
    "DELETE FROM sessions WHERE token=? OR expires<=?",
    q.cookies.sid || "",
    Date.now(),
  );
  const token = random(),
    ttl = 86400000 * 14;
  run(
    "INSERT INTO sessions VALUES(?,?,?,?)",
    token,
    email,
    Date.now() + ttl,
    Number(!!env.ADMIN_TOTP_SECRET && email === env.ADMIN_EMAIL),
  );
  r.cookie("sid", token, {
    sameSite: "lax",
    httpOnly: true,
    secure:
      q.secure ||
      q.get("Origin")?.startsWith("https://") ||
      !!env.APP_URL?.startsWith("https"),
    maxAge: ttl,
  });
}
app.post("/api/logout", (q, r) => {
  run("DELETE FROM sessions WHERE token=?", q.cookies.sid || "");
  r.clearCookie("sid").json({});
});
app.get("/api/library", (q, r) =>
  r.json(
    db
      .prepare(
        info(q.user).admin
          ? "SELECT * FROM content"
          : "SELECT * FROM content WHERE status='Published'",
      )
      .all(),
  ),
);
services({ app, db, run, one, env, stripe, info });
manage({ app, db, run, one, info });
support({ app, db, run, one, info });
db.exec(
  "CREATE TABLE IF NOT EXISTS attempts(email TEXT, id TEXT, deadline INTEGER, PRIMARY KEY(email,id))",
);
app.post("/api/attempt", (q, r) => {
  const { id, submit } = q.body;
  if (
    typeof id !== "string" ||
    !/^[0-3]-(?:quick-0|(?:full|exam)-(?:[0-9]|1[0-9]|20))$/.test(id)
  )
    return r.status(400).json({ error: "Invalid test" });
  let now = Date.now(),
    seconds = (
      id.includes("quick") ? [300, 300, 600, 180] : [1800, 3600, 3600, 840]
    )[Number(id[0])];
  if (submit) {
    run("DELETE FROM attempts WHERE email=? AND id=?", q.user.email, id);
    return r.json({});
  }
  run(
    "INSERT OR IGNORE INTO attempts VALUES(?,?,?)",
    q.user.email,
    id,
    now + seconds * 1000,
  );
  r.json({
    ...one(
      "SELECT deadline FROM attempts WHERE email=? AND id=?",
      q.user.email,
      id,
    ),
    now,
  });
});
app.post("/api/save", (q, r) => {
  if (!validState(q.body))
    return r.status(400).json({ error: "Invalid learner profile." });
  const token = q.get("If-Match");
  if (!token)
    return r.status(428).json({ error: "Reload your profile before saving." });
  const revision = random();
  const expected = token.replace(/^"([a-f0-9]{48})"$/, "$1");
  const state = JSON.stringify(q.body);
  const result = run(
    "UPDATE users SET state=?,previous_revision=revision,revision=? WHERE email=? AND revision=?",
    state,
    revision,
    q.user.email,
    expected,
  );
  if (!result.changes) {
    // A response can be lost after SQLite commits. Acknowledge only an exact
    // replay of the last accepted write for this account and base revision.
    const replay = one(
      "SELECT revision FROM users WHERE email=? AND previous_revision=? AND state=?",
      q.user.email,
      expected,
      state,
    );
    if (replay) return r.json({ revision: replay.revision });
    return r.status(412).json({
      error: "Your account or progress changed in another tab or device.",
    });
  }
  r.json({ revision });
});
if (
  !db
    .prepare("PRAGMA table_info(content)")
    .all()
    .some((x) => x.name === "revision")
)
  db.exec("ALTER TABLE content ADD COLUMN revision INTEGER NOT NULL DEFAULT 0");
db.exec(`
CREATE TABLE IF NOT EXISTS content_history(
 contentId INTEGER NOT NULL REFERENCES content(id) ON DELETE CASCADE,
 revision INTEGER NOT NULL, title TEXT NOT NULL, body TEXT NOT NULL,
 status TEXT NOT NULL, archived INTEGER NOT NULL,
 PRIMARY KEY(contentId,revision));
CREATE TRIGGER IF NOT EXISTS archive_content BEFORE UPDATE ON content
BEGIN
 INSERT INTO content_history VALUES(OLD.id,OLD.revision,OLD.title,OLD.body,OLD.status,unixepoch());
 DELETE FROM content_history WHERE contentId=OLD.id AND revision<=OLD.revision-30;
END;`);
app.get("/api/editor/:id/history", (q, r) => {
  if (!info(q.user).admin) return r.sendStatus(403);
  const id = Number(q.params.id);
  if (!Number.isSafeInteger(id) || id < 1) return r.sendStatus(400);
  r.json(
    db
      .prepare(
        "SELECT revision,title,status,archived FROM content_history WHERE contentId=? ORDER BY revision DESC",
      )
      .all(id),
  );
});
function validArticle(title, body) {
  if (
    typeof title !== "string" ||
    !title.trim() ||
    title.length > 180 ||
    typeof body !== "string" ||
    !body.trim() ||
    body.length > 40000
  )
    return false;
  if (!body.startsWith("@quiz ")) return true;
  try {
    const { minutes, intro, rows } = JSON.parse(body.slice(6));
    return (
      Number.isInteger(minutes) &&
      minutes >= 1 &&
      minutes <= 180 &&
      typeof intro === "string" &&
      !!intro.trim() &&
      Array.isArray(rows) &&
      rows.length > 0 &&
      rows.every((row) =>
        ["q", "a", "why"].every(
          (k) => typeof row?.[k] === "string" && row[k].trim(),
        ),
      )
    );
  } catch {
    return false;
  }
}
app.post("/api/editor", (q, r) => {
  if (!info(q.user).admin) return r.sendStatus(403);
  let { id, title, body, status, action, revision, version } = q.body;
  const invalid = () =>
    r
      .status(400)
      .json({ error: "Check the title, content and any practice questions." });
  if (id === undefined) {
    if (action !== undefined || !validArticle(title, body)) return invalid();
    run(
      "INSERT INTO content(title,body,status) VALUES(?,?,'Draft')",
      title.trim(),
      body,
    );
  } else {
    if (!Number.isSafeInteger(id) || id < 1) return invalid();
    if (action === undefined && !["Published", "Draft"].includes(status))
      return invalid();
    const current = one("SELECT * FROM content WHERE id=?", id);
    if (!current) return r.status(404).json({ error: "Article not found." });
    if (action === undefined) {
      ({ title, body } = current);
    } else {
      if (current.status !== "Draft")
        return r
          .status(409)
          .json({ error: "Unpublish this lesson before editing." });
      status = "Draft";
      if (action === "restore" && Number.isSafeInteger(version)) {
        const saved = one(
          "SELECT title,body FROM content_history WHERE contentId=? AND revision=?",
          id,
          version,
        );
        if (!saved) return r.status(404).json({ error: "Version not found." });
        ({ title, body } = saved);
      } else if (action !== "edit") return invalid();
    }
    if (!validArticle(title, body)) return invalid();
    if (
      !Number.isSafeInteger(revision) ||
      !run(
        "UPDATE content SET title=?,body=?,status=?,revision=revision+1 WHERE id=? AND revision=?",
        title.trim(),
        body,
        status,
        id,
        revision,
      ).changes
    )
      return r.status(409).json({
        error:
          "This lesson has changed. Copy your edits and reload to review the latest version.",
      });
  }
  r.json({ learners: one("SELECT count(*) n FROM users").n });
});
app.post("/api/checkout", async (q, r) => {
  if (!info(q.user).pay || q.user.plan !== "Free")
    return r.status(400).json({ error: "Checkout unavailable." });
  if (!["Pro", "Premium"].includes(q.body.plan))
    return r.status(400).json({ error: "Unknown plan." });
  const plan = q.body.plan === "Pro" ? "Pro" : "Premium";
  const session = await stripe.checkout.sessions.create({
    mode: "subscription",
    customer_email: q.user.email,
    line_items: [
      {
        quantity: 1,
        price_data: {
          currency: "usd",
          unit_amount: plan === "Pro" ? 1299 : 2499,
          recurring: { interval: "month" },
          product_data: { name: "BandPilot " + plan },
        },
      },
    ],
    subscription_data: { metadata: { email: q.user.email, plan } },
    success_url: env.APP_URL + "/app#Plans",
    cancel_url: env.APP_URL + "/app#Plans",
  });
  r.json({ url: session.url });
});
aiRoutes(app, env);
if (!dev) app.use(compression());
publicPages(app, origin, production, dev);
if (dev) {
  const { createServer } = await import("vite");
  const vite = await createServer({ server: { middlewareMode: true } });
  app.use(vite.middlewares);
} else
  app.use(
    express.static("dist", {
      dotfiles: "deny",
      setHeaders(r, file) {
        if (file.includes(sep + "assets" + sep))
          r.setHeader("Cache-Control", "public, max-age=31536000, immutable");
        else if (file.endsWith(".html"))
          r.setHeader("Cache-Control", "no-cache");
        else if (file.endsWith(".mp3"))
          r.setHeader("Cache-Control", "public, max-age=3600, must-revalidate");
      },
    }),
  );
app.use((err, q, r, next) => {
  if (r.headersSent) return next(err);
  const status =
    err.type === "StripeSignatureVerificationError"
      ? 400
      : [400, 403, 404, 413, 415, 416].includes(err.status)
        ? err.status
        : 500;
  if (status === 500)
    console.error(
      "Request failed",
      q.method,
      q.route?.path || "unknown",
      err.name,
    );
  r.status(status).json({
    error:
      status === 413
        ? "Request too large."
        : status === 500
          ? "Service unavailable. Please try again."
          : "Invalid request.",
  });
});
const server = app.listen(Number(env.PORT) || 3000, "0.0.0.0", () =>
  console.log("BandPilot ready"),
);
server.requestTimeout = 60000;
for (const signal of ["SIGTERM", "SIGINT"])
  process.once(signal, () => {
    server.close(() => {
      db.close();
      process.exit(0);
    });
    setTimeout(() => server.closeAllConnections(), 15000).unref();
  });
