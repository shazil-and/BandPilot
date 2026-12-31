import { publicPages } from "./seo.mjs";
import {
  readFileSync as read,
  writeFileSync,
  mkdirSync,
  readdirSync,
  statSync,
  existsSync,
  cpSync,
} from "node:fs";
import { extname } from "node:path";
const files = {};
for (const p of readdirSync("dist", { recursive: true })) {
  if (
    !statSync("dist/" + p).isFile() ||
    p.startsWith("server/") ||
    p.startsWith(".openai/") ||
    p.startsWith("drizzle/")
  )
    continue;
  const type =
    {
      ".css": "text/css",
      ".js": "text/javascript",
      ".woff2": "font/woff2",
      ".svg": "image/svg+xml",
      ".html": "text/html",
    }[extname(p)] || "text/plain";
  files["/" + p] = [
    type,
    read("dist/" + p, type === "font/woff2" ? "base64" : "utf8"),
  ];
}
publicPages(
  {
    use() {},
    get(paths, fn) {
      for (const path of [paths].flat())
        fn(
          {},
          {
            set() {
              return this;
            },
            type(t) {
              this.mime = { html: "text/html", text: "text/plain" }[t] || t;
              return this;
            },
            send(body) {
              files[path] = [this.mime + "; charset=utf-8", body];
            },
          },
        );
    },
  },
  "https://bandpilot.shazi-tech-1764.chatgpt.site",
  true,
);
const media = read("media.txt", "utf8").trim().split("\n");
mkdirSync("dist/server", { recursive: true });
if (existsSync(".openai/hosting.json")) cpSync(".openai", "dist/.openai", { recursive: true });
cpSync("drizzle", "dist/drizzle", { recursive: true });
writeFileSync(
  "dist/server/index.js",
  "const files=" +
    JSON.stringify(files) +
    ";const media=new Set(" +
    JSON.stringify(media) +
    ");\n" +
    read("operations.js", "utf8") +
    "\n" +
    read("worker.mjs", "utf8"),
);
console.log(
  Object.keys(files).length,
  "routes",
  media.length,
  "external assets",
);
