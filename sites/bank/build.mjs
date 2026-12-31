import { readFileSync, writeFileSync } from "node:fs";
import { audioQ, academicQ, generalQ } from "./items.js";
const read = (name) => readFileSync("bank/" + name + ".txt", "utf8").trim();
const names = ["river", "coast", "studio", "archive"];
function group(qs, texts, titles) {
  return qs.map((items, part) => ({
    title: titles[part],
    text: texts[part],
    qs: items.map((x, k) => ({ ...x, part, key: titles[part] + k })),
  }));
}
function reading(key, qs) {
  let parts = read(key)
    .split("\n===\n")
    .map((s) => s.split("\n\n"));
  return group(
    qs,
    parts.map((a) => a.slice(1).join("\n\n")),
    parts.map((a) => a[0]),
  );
}
writeFileSync(
  "bank/papers.json",
  JSON.stringify({
    listening: group(
      audioQ,
      names.map((f) =>
        read(f)
          .split("\n")
          .filter((s) => s.includes(" "))
          .map((s) => s.slice(2))
          .join("\n\n"),
      ),
      [
        "Evening course booking",
        "Mill Bay volunteers",
        "Hospital signs",
        "Ships’ logs and climate",
      ],
    ).map((p, k) => ({ ...p, src: "/" + names[k] + ".mp3" })),
    academic: reading("academic", academicQ),
    general: reading("general", generalQ),
  }),
);

// Keep all twenty full scripts and answer keys off the dashboard's critical path.
import { mkdirSync } from "node:fs";
import { sets } from "../series.js";
mkdirSync("bank/generated", { recursive: true });
const catalog = sets.map((paper) => {
  if (!paper) return null;
  const { id, track, label, listening, reading } = paper;
  writeFileSync("bank/generated/paper" + id + ".json", JSON.stringify(paper));
  const heading = ({ title }) => ({ title });
  return {
    id,
    track,
    label,
    listening: listening.map(heading),
    reading: reading.map(heading),
  };
});
writeFileSync("bank/generated/catalog.json", JSON.stringify(catalog));
