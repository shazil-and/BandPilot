import { fork } from "node:child_process";
import { once } from "node:events";
import { DatabaseSync } from "node:sqlite";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import assert from "node:assert/strict";
const folder = mkdtempSync(join(tmpdir(), "pilot-mail-")),
  DB_FILE = join(folder, "db.sqlite"),
  APP_URL = "https://study.example.org";
const server = fork("server.mjs", [], {
  silent: true,
  execArgv: ["--import", "./tests/mail-fixture.mjs"],
  env: {
    NODE_ENV: "production",
    PORT: "3934",
    DB_FILE,
    APP_URL,
    RESEND_API_KEY: "test-only",
    MAIL_FROM: "study@example.org",
    VERIFY_EMAIL: "1",
  },
});
const mails = [];
server.on("message", (mail) => mails.push(mail));
server.stderr.pipe(process.stderr);
async function request(endpoint, body, status = 200, cookie = "") {
  const r = await fetch("http://127.0.0.1:3934/api/" + endpoint, {
    headers: { Origin: APP_URL, "Content-Type": "application/json", cookie },
    method: body ? "POST" : "GET",
    body: JSON.stringify(body),
  });
  assert.equal(r.status, status, endpoint);
  return {
    data: await r.json(),
    cookie: r.headers.get("set-cookie")?.split(";")[0],
  };
}
async function lastMail(n) {
  for (let i = 0; i < 50 && mails.length < n; i++)
    await new Promise((resolve) => setTimeout(resolve, 20));
  assert.equal(mails.length, n);
  return mails[n - 1].text;
}
let db;
try {
  await Promise.race([
    once(server.stdout, "data"),
    once(server, "exit").then(() => {
      throw Error("Mail test server exited");
    }),
  ]);
  db = new DatabaseSync(DB_FILE);
  const email = "demo@example.org",
    account = {
      email,
      name: "Learner",
      password: "Pebble-Sunset-74-River",
      confirmPassword: "Pebble-Sunset-74-River",
    };
  await request("register", account, 403);
  const emailCode = (await lastMail(1)).match(/\b\d{6}\b/)[0];
  await request("register", { ...account, emailCode: "000000" }, 403);
  const first = await request("register", { ...account, emailCode });
  const stored = db
    .prepare("SELECT salt,hash,state FROM users WHERE email=?")
    .get(email);
  assert.ok(stored.salt.startsWith("s2:") && stored.hash.length === 64);
  assert.ok(!stored.state.includes(account.password));
  assert.equal(first.data.role, "learner");
  const second = await request("login", account);
  assert.ok(first.cookie && second.cookie);
  await request("recover", { email });
  const link = new URL((await lastMail(2)).split("\n").at(-1));
  assert.equal(link.origin + link.pathname, APP_URL + "/app");
  const code = link.hash.split("/")[1],
    password = "Ferry-Canyon-68-White";
  await request("reset", { code, password, confirmPassword: "mismatch" }, 400);
  await request(
    "reset",
    {
      code,
      password: "password123456789!",
      confirmPassword: "password123456789!",
    },
    400,
  );
  await request("reset", { code, password, confirmPassword: password });
  await request("reset", { code, password, confirmPassword: password }, 400);
  for (const account of [first, second])
    assert.equal(
      (await request("me", undefined, 200, account.cookie)).data.email,
      undefined,
    );
  await request("login", account, 401);
  await request("login", { email, password });
  await request("recover", { email });
  const outstanding = (await lastMail(3)).split("Recover/")[1];
  db.prepare("INSERT INTO google_users VALUES('fixture',?)").run(email);
  await request("recover", { email });
  await request("recover", { email: "unknown@example.org" });
  await request(
    "reset",
    { code: outstanding, password, confirmPassword: password },
    400,
  );
  await request("login", { email, password }, 401);
  assert.equal(mails.length, 3);
  console.log(
    "Signup verification, recovery link, session revocation, single use and Google account separation passed.",
  );
} finally {
  db?.close();
  if (server.exitCode === null) {
    const end = once(server, "exit");
    server.kill();
    await end;
  }
  rmSync(folder, { recursive: true, force: true });
}
