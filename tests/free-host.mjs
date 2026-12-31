import { spawn, spawnSync } from "node:child_process";
import { once } from "node:events";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import assert from "node:assert/strict";
import { Secret, TOTP } from "otpauth";
import { randomBytes } from "node:crypto";
const folder = mkdtempSync(join(tmpdir(), "bp-free-"));
const learner = "learner@example.org";
const secret = new Secret({ size: 20 });
const config = {
  PORT: "3973",
  NODE_ENV: "production",
  APP_URL: "https://study.example.org",
  DB_FILE: join(folder, "data.sqlite"),
  HOSTED_AUTH: "google",
  GOOGLE_CLIENT_ID: "example.apps.googleusercontent.com",
  GOOGLE_CLIENT_SECRET: "fixture",
  PILOT_EMAILS: learner,
  ADMIN_EMAIL: "staff@example.org",
  ADMIN_TOTP_SECRET: secret.base32,
  ADMIN_INVITE: randomBytes(32).toString("hex"),
};
let server;
async function start(changes = {}) {
  server = spawn(process.execPath, ["server.mjs"], {
    env: { ...config, ...changes },
    stdio: ["ignore", "pipe", "inherit"],
  });
  await Promise.race([
    once(server.stdout, "data"),
    once(server, "exit").then(() => {
      throw Error("Server failed to start");
    }),
  ]);
}
async function stop() {
  if (server && server.exitCode === null && server.signalCode === null) {
    const done = once(server, "exit");
    server.kill();
    await done;
  }
}
async function api(path, body, status = 200, cookie = "") {
  const response = await fetch("http://127.0.0.1:3973/api/" + path, {
    method: body ? "POST" : "GET",
    headers: {
      cookie,
      "Content-Type": "application/json",
      Origin: config.APP_URL,
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  assert.equal(response.status, status, path);
  return response.json();
}
try {
  for (const change of [
    { HOSTED_AUTH: "unknown" },
    { GOOGLE_CLIENT_SECRET: "" },
    { PILOT_EMAILS: "bad" },
    { ADMIN_TOTP_SECRET: "" },
    { ADMIN_INVITE: "short" },
    { MAIL_FROM: "mail@example.org", RESEND_API_KEY: "fixture" },
  ]) {
    assert.equal(
      spawnSync(process.execPath, ["server.mjs"], {
        env: { ...config, ...change },
        timeout: 8000,
      }).status,
      1,
    );
  }
  await start();
  const me = await api("me");
  assert.ok(
    me.googleOnly && me.google && !me.ai && !me.mail && !me.pay && !me.guestAI,
  );
  const user = {
    email: learner,
    name: "Learner",
    password: "Pebble-Sunset-74-River",
    confirmPassword: "Pebble-Sunset-74-River",
  };
  await api("register", user, 403);
  await api("login", user, 403);
  await api("recover", user, 503);
  const staff = {
    ...user,
    email: config.ADMIN_EMAIL,
    invite: config.ADMIN_INVITE,
  };
  await api("register", staff, 403);
  const otp = new TOTP({ secret }).generate();
  assert.equal((await api("register", { ...staff, otp })).admin, true);
  await stop();
  // Seed the same linked identity and session tables used by the OAuth callback.
  const db = new DatabaseSync(config.DB_FILE);
  db.prepare("INSERT INTO users(email,state,revision) VALUES(?,?,?)").run(
    learner,
    JSON.stringify({ done: ["1-8"] }),
    randomBytes(24).toString("hex"),
  );
  db.prepare("INSERT INTO google_users VALUES(?,?)").run("test-sub", learner);
  db.prepare("INSERT INTO sessions(token,email,expires) VALUES(?,?,?)").run(
    "sample",
    learner,
    Date.now() + 60000,
  );
  db.close();
  await start();
  assert.deepEqual((await api("me", null, 200, "sid=sample")).state.done, [
    "1-8",
  ]);
  await stop();
  await start({ PILOT_EMAILS: "other@example.org" });
  assert.equal((await api("me", null, 200, "sid=sample")).email, undefined);
  await stop();
  await start({
    HOSTED_AUTH: "email",
    PILOT_EMAILS: "",
    MAIL_FROM: "study@example.org",
    RESEND_API_KEY: "fixture",
  });
  const upgraded = await api("me");
  assert.ok(
    upgraded.verifyEmail &&
      upgraded.mail &&
      upgraded.google &&
      !upgraded.googleOnly,
  );
  const saved = new DatabaseSync(config.DB_FILE, { readOnly: true });
  assert.deepEqual(
    JSON.parse(
      saved.prepare("SELECT state FROM users WHERE email=?").get(learner).state,
    ).done,
    ["1-8"],
  );
  saved.close();
  console.log(
    "Free-host settings, staff MFA, learner restrictions, session revocation, restart and upgrade passed.",
  );
} finally {
  await stop();
  rmSync(folder, { recursive: true, force: true });
}
