import { snapshot } from "../backup.mjs";
import { mkdtempSync, rmSync, statSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { spawn } from "node:child_process";
import { once } from "node:events";
import assert from "node:assert/strict";
const temp = mkdtempSync(join(tmpdir(), "pilot-restore-"));
let server;
try {
  const original = join(temp, "live.sqlite");
  const live = new DatabaseSync(original);
  live.exec(
    "PRAGMA journal_mode=WAL; CREATE TABLE users(email TEXT PRIMARY KEY,salt TEXT,hash BLOB,state TEXT,plan TEXT DEFAULT 'Free');CREATE TABLE sessions(token TEXT PRIMARY KEY,email TEXT,expires INTEGER)",
  );
  live
    .prepare("INSERT INTO users(email,state) VALUES(?,?)")
    .run("demo@example.org", JSON.stringify({ name: "Jo", done: ["1-1"] }));
  live
    .prepare("INSERT INTO sessions VALUES(?,?,?)")
    .run("fixture", "demo@example.org", Date.now() + 3600000);
  const file = await snapshot(original, temp);
  assert.equal(statSync(file).mode & 0o077, 0);
  live.exec("DELETE FROM sessions");
  live.close();
  server = spawn(process.execPath, ["server.mjs"], {
    env: {
      NODE_ENV: "production",
      DB_FILE: file,
      PORT: "3949",
      APP_URL: "https://study.example.org",
    },
    stdio: ["ignore", "pipe", "inherit"],
  });
  await Promise.race([
    once(server.stdout, "data"),
    once(server, "exit").then(() => {
      throw Error("Restored server failed to start");
    }),
  ]);
  const base = "http://localhost:3949/api/";
  const me = await (
    await fetch(base + "me", { headers: { cookie: "sid=fixture" } })
  ).json();
  assert.deepEqual(me.state.done, ["1-1"]);
  assert.equal(me.revision.length, 48);
  const results = await Promise.all(
    ["1-2", "1-3"].map((id) =>
      fetch(base + "save", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          cookie: "sid=fixture",
          "If-Match": JSON.stringify(me.revision),
        },
        body: JSON.stringify({ ...me.state, done: [...me.state.done, id] }),
      }),
    ),
  );
  assert.deepEqual(results.map((x) => x.status).sort(), [200, 412]);
  console.log(
    "Live WAL snapshot, isolated restore, schema upgrade and concurrent saves passed",
  );
} finally {
  if (server && server.exitCode === null) {
    server.kill();
    await once(server, "exit");
  }
  rmSync(temp, { recursive: true, force: true });
}
