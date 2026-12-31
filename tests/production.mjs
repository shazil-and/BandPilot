// Run from the project root after npm run build.
import { spawn, spawnSync } from "node:child_process";
import { once } from "node:events";
import { mkdtempSync, rmSync, readdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import assert from "node:assert/strict";
const root = mkdtempSync(join(tmpdir(), "bandpilot-check-"));
const env = {
  NODE_ENV: "production",
  PORT: "3919",
  APP_URL: "https://study.example.org",
  DB_FILE: join(root, "test.sqlite"),
};
const start = async () => {
  const proc = spawn(process.execPath, ["server.mjs"], {
    env,
    stdio: ["ignore", "pipe", "inherit"],
  });
  await Promise.race([
    once(proc.stdout, "data"),
    once(proc, "exit").then(() => {
      throw Error("Startup failed");
    }),
  ]);
  return proc;
};
const request = (path, options) =>
  fetch("http://localhost:3919" + path, options);
const post = (body) =>
  request("/api/register", {
    method: "POST",
    headers: { "Content-Type": "application/json", Origin: env.APP_URL },
    body: JSON.stringify(body),
  });
let server;
try {
  for (const config of [
    { APP_URL: "http://example.org" },
    { GOOGLE_CLIENT_ID: "incomplete" },
    { STRIPE_SECRET_KEY: "incomplete" },
    { ADMIN_EMAIL: "test@example.org" },
    { RESEND_API_KEY: "incomplete" },
    { ALLOW_GUEST_AI: "1" },
    { DB_FILE: "public/invalid.sqlite" },
  ]) {
    const failure = spawnSync(process.execPath, ["server.mjs"], {
      env: { ...env, ...config },
      timeout: 30000,
    });
    assert.equal(failure.status, 1);
  }
  server = await start();
  assert.equal((await request("/readyz")).status, 200);
  const html = await request("/");
  assert.equal(html.status, 200);
  assert.equal(html.headers.get("x-frame-options"), "DENY");
  assert.equal(html.headers.get("cache-control"), "no-cache");
  assert.match(
    html.headers.get("content-security-policy"),
    /frame-ancestors 'none'/,
  );
  const asset = readdirSync("dist/assets").find((s) =>
    /^index-.*\.js$/.test(s),
  );
  const js = await request("/assets/" + asset, {
    headers: { "Accept-Encoding": "gzip" },
  });
  assert.equal(js.headers.get("content-encoding"), "gzip");
  assert.match(js.headers.get("cache-control"), /immutable/);
  const clip = await request("/lessons/0.mp3", {
    headers: { Range: "bytes=0-127" },
  });
  assert.equal(clip.status, 206);
  assert.equal((await clip.arrayBuffer()).byteLength, 128);
  const a = await post({
    email: "learner@example.org",
    name: "Sam",
    password: "Pebble-Sunset-74-River",
    confirmPassword: "Pebble-Sunset-74-River",
    state: { name: "Sam" },
  });
  assert.equal(a.status, 200);
  const cookie = a.headers.get("set-cookie");
  for (const flag of ["Secure", "HttpOnly", "SameSite=Lax"])
    assert.ok(cookie.includes(flag));
  server.kill();
  await once(server, "exit");
  server = await start();
  const user = await (
    await request("/api/me", { headers: { cookie: cookie.split(";")[0] } })
  ).json();
  assert.equal(user.production, true);
  assert.equal(user.state.name, "Sam");
  for (let i = 0; i < 26; i++) {
    const bad = await request("/api/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: "{}",
    });
    assert.equal(bad.status, i < 25 ? 400 : 429);
    if (i === 25) assert.ok(+bad.headers.get("retry-after") > 0);
  }
  console.log(
    "Production configuration, headers, caching, audio ranges, secure sessions, restart and rate limiting passed.",
  );
} finally {
  if (server && server.exitCode === null) {
    server.kill();
    await once(server, "exit");
  }
  rmSync(root, { recursive: true, force: true });
}
