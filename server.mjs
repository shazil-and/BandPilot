import { accounts, support } from "./accounts.mjs";
import { publicPages } from "./seo.mjs";
import { identity } from "./identity.mjs";
import { manage } from "./admin.mjs";
import { services } from "./services.mjs";
import { aiRoutes, isReady, localEnabled } from "./ai.mjs";
import express from "express";
import cookieParser from "cookie-parser";
import { DatabaseSync } from "node:sqlite";
import { randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import Stripe from "stripe";
import compression from "compression";
import { existsSync } from "node:fs";
import { resolve, sep } from "node:path";
const production = process.env.NODE_ENV === "production";
const origin = process.env.APP_URL;
const dev = process.argv.includes("--dev");
const hops = Number(process.env.TRUST_PROXY_HOPS || 0);
if (!Number.isInteger(hops) || hops < 0 || hops > 10)
  throw Error("Invalid TRUST_PROXY_HOPS");
if (production) {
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
  ["/api/login", "/api/admin", "/api/recover", "/api/reset", "/api/remove"],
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
const google = accounts({ app, db, one, run, env, issueSession, validState });
const info = (u) => ({
  google,
  googleUser: !!u && !!one("SELECT 1 FROM google_users WHERE email=?", u.email),
  contactEmail: /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(env.CONTACT_EMAIL || "")
    ? env.CONTACT_EMAIL
    : null,
  production,
  email: u?.email,
  plan: u?.plan || "Free",
  admin:
    !!u &&
    u.email === env.ADMIN_EMAIL &&
    !!one("SELECT email FROM admins WHERE email=?", u.email),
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
});
app.get("/api/me", async (q, r) =>
  r.json({ ...info(q.user), ai: await isReady(env) }),
);
app.post(["/api/register", "/api/login"], async (q, r) => {
  let { email, password, state } = q.body;
  if (state !== undefined && !validState(state))
    return r.status(400).json({ error: "Invalid learner profile." });
  email = String(email).trim().toLowerCase();
  if (
    !/^\S+@\S+\.\S+$/.test(email) ||
    typeof password !== "string" ||
    password.length < 8 ||
    password.length > 512 ||
    email.length > 254
  )
    return r
      .status(400)
      .json({ error: "Enter your email and at least 8 password characters." });
  const u = one("SELECT * FROM users WHERE email=?", email),
    salt = u?.salt || random(),
    hash = await promisify(scrypt)(password, salt, 64);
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
    !timingSafeEqual(hash, u.hash) ||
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
  r.json(info(one("SELECT * FROM users WHERE email=?", email)));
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
  const result = run(
    "UPDATE users SET state=?,revision=? WHERE email=? AND revision=?",
    JSON.stringify(q.body),
    revision,
    q.user.email,
    token.replace(/^"([a-f0-9]{48})"$/, "$1"),
  );
  if (!result.changes)
    return r.status(412).json({
      error: "Your account or progress changed in another tab or device.",
    });
  r.json({ revision });
});
app.post("/api/editor", (q, r) => {
  if (!info(q.user).admin) return r.sendStatus(403);
  let { title, body, id, status } = q.body;
  if (id !== undefined) {
    if (
      !Number.isSafeInteger(id) ||
      id < 1 ||
      !["Published", "Draft"].includes(status)
    )
      return r
        .status(400)
        .json({ error: "Invalid article or publication status." });
    if (!run("UPDATE content SET status=? WHERE id=?", status, id).changes)
      return r.status(404).json({ error: "Article not found." });
  } else if (
    typeof title !== "string" ||
    !title.trim() ||
    title.length > 180 ||
    typeof body !== "string" ||
    !body.trim() ||
    body.length > 40000
  )
    return r
      .status(400)
      .json({ error: "Provide a short title and article body." });
  else
    run(
      "INSERT INTO content(title,body,status) VALUES(?,?,'Draft')",
      title,
      body,
    );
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
