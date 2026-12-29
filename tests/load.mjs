// Bounded local smoke check. This never targets a deployed instance.
import { spawn } from "node:child_process";
import { once } from "node:events";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import assert from "node:assert/strict";
const temp = mkdtempSync(join(tmpdir(), "pilot-load-"));
const port = 3959;
const base = "http://127.0.0.1:" + port;
const proc = spawn(process.execPath, ["server.mjs"], {
  env: {
    PORT: String(port),
    DB_FILE: join(temp, "students.sqlite"),
    NODE_ENV: "production",
    APP_URL: "https://study.example.org",
  },
  stdio: ["ignore", "pipe", "inherit"],
});
try {
  await Promise.race([
    once(proc.stdout, "data"),
    once(proc, "exit").then(() => {
      throw Error("Startup failed");
    }),
  ]);
  const times = [];
  const requests = [
    "/",
    "/api/me",
    "/lessons/0.mp3",
    "/healthz",
    "/audio/set20-1.mp3",
  ];
  await Promise.all(
    Array.from({ length: 8 }, async (_, worker) => {
      for (let index = 0; index < 15; index++) {
        const path = requests[(worker + index) % requests.length],
          audio = path.endsWith(".mp3");
        const start = performance.now();
        const response = await fetch(base + path, {
          headers: audio ? { range: "bytes=0-4095" } : {},
          signal: AbortSignal.timeout(20000),
        });
        assert.equal(response.status, audio ? 206 : 200);
        const size = (await response.arrayBuffer()).byteLength;
        if (audio) assert.equal(size, 4096);
        else assert.ok(size > 0);
        times.push(performance.now() - start);
      }
    }),
  );
  times.sort((a, b) => a - b);
  console.log(
    times.length,
    "successful local requests with 8 workers. Median",
    Math.round(times[60]),
    "ms. p95",
    Math.round(times[113]),
    "ms.",
  );
} finally {
  if (proc.exitCode === null) {
    proc.kill();
    await once(proc, "exit");
  }
  rmSync(temp, { recursive: true, force: true });
}
