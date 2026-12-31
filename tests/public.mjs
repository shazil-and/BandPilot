import { spawn } from "node:child_process";
import { once } from "node:events";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import assert from "node:assert/strict";
const root = mkdtempSync(join(tmpdir(), "pilot-public-"));
const origin = "https://study.example.org";
const env = {
  NODE_ENV: "production",
  PORT: "3981",
  APP_URL: origin,
  SEARCH_INDEX: "1",
  DB_FILE: join(root, "test.sqlite"),
};
const proc = spawn(process.execPath, ["server.mjs"], {
  env,
  stdio: ["ignore", "pipe", "inherit"],
});
try {
  await Promise.race([
    once(proc.stdout, "data"),
    once(proc, "exit").then(() => {
      throw Error("Failed to start");
    }),
  ]);
  const get = (path) => fetch("http://127.0.0.1:3981" + path);
  const robots = await (await get("/robots.txt")).text();
  assert.ok(robots.includes(origin + "/sitemap.xml"));
  const xml = await (await get("/sitemap.xml")).text();
  const paths = Array.from(xml.matchAll(/<loc>([^<]+)<\/loc>/g), (m) =>
    m[1].slice(origin.length),
  );
  const titles = new Set(),
    desc = new Set(),
    linked = new Set();
  assert.equal(paths.length, 111);
  assert.ok(paths.includes("/privacy") && paths.includes("/terms"));
  for (const path of paths) {
    const r = await get(path);
    assert.equal(r.status, 200, path);
    assert.ok(!r.headers.get("X-Robots-Tag"));
    const text = await r.text();
    assert.ok(
      text.includes('href="/privacy"') && text.includes('href="/terms"'),
    );
    const title = text.match(/<title>(.*?)<\/title>/)[1];
    const summary = text.match(/name="description" content="([^"]+)"/)[1];
    assert.ok(!titles.has(title), title);
    titles.add(title);
    assert.ok(!desc.has(summary), path);
    desc.add(summary);
    assert.ok(text.includes('rel="canonical" href="' + origin + path + '"'));
    assert.equal(text.match(/<h1>/g).length, 1);
    const ld = JSON.parse(
      text.match(/application\/ld\+json">(.*?)<\/script>/)[1],
    );
    assert.equal(ld["@graph"][0].url, origin + path);
    assert.ok(!text.includes("undefined"), path);
    for (const a of text.matchAll(/<a href="(\/ielts[^"]*)"/g)) {
      assert.ok(paths.includes(a[1]), a[1]);
      linked.add(a[1]);
    }
  }
  assert.equal(linked.size, 106);
  assert.equal((await get("/ielts/unknown")).status, 404);
  for (const path of ["/app", "/index.html"])
    assert.match((await get(path)).headers.get("X-Robots-Tag"), /noindex/);
  console.log(
    paths.length,
    "public pages, canonical URLs, unique titles, structured data, internal links, noindex and 404 passed.",
    desc.size,
    "unique descriptions.",
  );
} finally {
  if (proc.exitCode === null) {
    proc.kill();
    await once(proc, "exit");
  }
  rmSync(root, { recursive: true, force: true });
}
