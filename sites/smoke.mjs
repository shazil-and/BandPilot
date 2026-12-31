import { DatabaseSync } from "node:sqlite";
import { readFileSync } from "node:fs";
import worker from "./dist/server/index.js";
import assert from "node:assert/strict";
const sql = new DatabaseSync(":memory:");
sql.exec(readFileSync("drizzle/0000_progress.sql", "utf8"));
sql.exec(readFileSync("drizzle/0001_operations.sql", "utf8"));
sql.exec(readFileSync("drizzle/0002_owner.sql", "utf8"));
const DB = {
  prepare(q) {
    return {
      args: [],
      bind(...args) {
        this.args = args;
        return this;
      },
      all() {
        return { results: sql.prepare(q).all(...this.args) };
      },
      first() {
        return sql.prepare(q).get(...this.args);
      },
      run() {
        return q.startsWith("SELECT")
          ? { results: sql.prepare(q).all(...this.args) }
          : { meta: sql.prepare(q).run(...this.args) };
      },
    };
  },
  batch(stmts) {
    return stmts.map((s) => s.run());
  },
};
const origin = "https://bandpilot.example";
async function call(
  path,
  body,
  uid = "owner",
  rev = "",
  status = 200,
  mail = uid + "@example.org",
) {
  const headers = {
    origin,
    "content-type": "application/json",
    "if-match": '"' + rev + '"',
  };
  if (uid)
    Object.assign(headers, {
      "oai-authenticated-user-id": uid,
      "oai-authenticated-user-email": mail,
    });
  const r = await worker.fetch(
    new Request(origin + path, {
      headers,
      method: body ? "POST" : "GET",
      body: JSON.stringify(body),
    }),
    {
      DB,
      BP_ADMIN_EMAIL: "owner@example.org",
      BP_STORAGE_KEY: btoa("a".repeat(32)),
    },
  );
  assert.equal(r.status, status, path);
  return r.headers.get("content-type").startsWith("application/json")
    ? r.json()
    : r.text();
}
for (const path of ["/", "/ielts", "/privacy", "/terms", "/app", "/readyz"])
  await call(path);
const html = await call("/app");
for (const [, a] of html.matchAll(/(?:src|href)="(\/[^"]+)"/g)) await call(a);
const { revision } = await call("/api/me");
assert.equal(
  (await call("/api/me", undefined, "different", "", 200, "owner@example.org"))
    .admin,
  false,
);
await call("/api/admin", undefined, "different", "", 403, "owner@example.org");
await call("/api/admin", undefined, "owner", "", 403, "new@example.org");
await call("/api/admin", { action: "testGroq" }, "other", "", 403);
assert.equal((await call("/api/me")).admin, true);
assert.equal((await call("/api/me")).role, "admin");
assert.equal((await call("/api/me", undefined, "other")).role, "learner");
assert.equal((await call("/api/me", undefined, "")).role, "guest");
await call("/api/save", {role:"admin"}, "other", revision, 400);
await call("/api/save", {password:"never store this"}, "other", revision, 400);
const body = { name: "Z", done: ["0-1"] };
const a = await call("/api/save", body, "owner", revision);
assert.deepEqual(a, await call("/api/save", body, "owner", revision));
await call("/api/save", {}, "owner", revision, 412);
await call("/api/save", {}, "", revision, 401);
assert.deepEqual((await call("/api/me")).state, body);
assert.equal((await call("/api/me", undefined, "other")).state, null);
const attempt = { id: "0-full-1" };
assert.equal(
  (await call("/api/attempt", attempt)).deadline,
  (await call("/api/attempt", attempt)).deadline,
);
await call("/api/remove", { confirmEmail: "owner@example.org" });
assert.equal((await call("/api/me")).state, null);
console.log(
  "Pages, assets, save retry, two-account isolation, stale saves, timers and deletion passed",
);
await call("/api/me");
for (const url of ["/api/admin", "/api/editor/1/history"])
  await call(url, undefined, "other", "", 403);
await call("/api/editor", { title: "Test", body: "Draft" }, "other", "", 403);
await call("/api/editor", { title: "Test", body: "Draft" });
assert.deepEqual(await call("/api/library", undefined, ""), []);
await call("/api/editor", { id: 1, status: "Published", revision: 0 });
assert.equal((await call("/api/library", undefined, "other")).length, 1);
await call(
  "/api/editor",
  { id: 1, status: "Draft", revision: 0 },
  "owner",
  "",
  409,
);
assert.equal((await call("/api/editor/1/history")).length, 1);
await call(
  "/api/support",
  { category: "Account", message: "Please help me" },
  "other",
);
await call("/api/me", undefined, "third");
assert.equal((await call("/api/support", undefined, "third")).length, 0);
await call("/api/support", { id: 1, reply: "Done" });
assert.equal((await call("/api/support", undefined, "other"))[0].reply, "Done");
const secret = "gsk_" + "a".repeat(30);
const settings = { action: "settings", enabled: true, daily: 3, key: secret };
await call("/api/admin", settings, "other", "", 403);
globalThis.fetch = async (url, opts) => {
  assert.equal(opts.headers.Authorization, "Bearer " + secret);
  if (url.endsWith("/models"))
    return Response.json({
      data: [{ id: "openai/gpt-oss-20b" }, { id: "whisper-large-v3-turbo" }],
    });
  if (url.endsWith("/transcriptions"))
    return Response.json({ text: "I enjoy going to the gym." });
  const grade = JSON.parse(opts.body).response_format;
  return Response.json({
    choices: [
      {
        message: {
          content: grade
            ? JSON.stringify({
                sufficient: true,
                scores: [6, 6.5, 7, 7],
                evidence: ["a", "b", "c", "d"],
                correction: "Try this",
                exercise: "Try again",
              })
            : "Practice tips",
        },
      },
    ],
  });
};
await call("/api/admin", { ...settings, enabled: false });
await call("/api/ai", { text: "test" }, "other", "", 403);
assert.equal(
  (await call("/api/admin", { action: "testGroq" })).text,
  "Practice tips",
);
settings.daily = 4;
const result = await call("/api/admin", settings);
assert(!JSON.stringify(result).includes(secret));
assert(
  !sql
    .prepare("SELECT vault FROM operator_config")
    .get()
    .vault.includes(secret),
);
assert.equal((await call("/api/me", undefined, "other")).ai, true);
await call("/api/admin", { action: "access", account: "other", pause: true });
await call("/api/ai", { text: "help" }, "other", "", 403);
assert.equal((await call("/api/ai", { text: "help" })).text, "Practice tips");
assert.deepEqual(
  (await call("/api/grade", { task: 1, essay: "essay ".repeat(12) })).scores,
  [6, 6.5, 7, 7],
);
assert.deepEqual(
  (await call("/api/voice", { audio: btoa("RIFF0000WAVE" + "a".repeat(1000)) }))
    .scores,
  [],
);
await call("/api/ai", { text: "help" }, "owner", "", 429);
await call("/api/admin", {
  action: "settings",
  enabled: false,
  daily: 40,
  clear: true,
});
assert.equal((await call("/api/me")).ai, false);
console.log(
  "Owner, learner, support privacy, content revisions, encrypted key, AI mock and limits passed",
);
