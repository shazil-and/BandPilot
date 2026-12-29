// Create a consistent snapshot of a running SQLite database, including its WAL.
import { DatabaseSync, backup } from "node:sqlite";
import { mkdtempSync, mkdirSync, realpathSync, chmodSync } from "node:fs";
import { join, resolve, sep } from "node:path";
import { pathToFileURL } from "node:url";
export async function snapshot(source, directory) {
  if (!source || !directory || source === ":memory:")
    throw Error("Supply DB_FILE and a private backup directory.");
  mkdirSync(directory, { recursive: true, mode: 0o700 });
  const location = realpathSync(directory);
  for (const name of ["public", "dist"]) {
    const root = resolve(name);
    if (location === root || location.startsWith(root + sep))
      throw Error("Backups must be outside web directories.");
  }
  const db = new DatabaseSync(source, { readOnly: true });
  let file;
  try {
    db.prepare("SELECT email FROM users LIMIT 0").all();
    const folder = mkdtempSync(
      join(
        location,
        "bandpilot-" + new Date().toISOString().replaceAll(":", "-") + "-",
      ),
    );
    file = join(folder, "students.sqlite");
    await backup(db, file);
  } finally {
    db.close();
  }
  chmodSync(file, 0o600);
  const check = new DatabaseSync(file, { readOnly: true });
  try {
    if (
      check.prepare("PRAGMA integrity_check").get().integrity_check !== "ok" ||
      check.prepare("PRAGMA foreign_key_check").get()
    )
      throw Error("Snapshot failed verification");
  } finally {
    check.close();
  }
  return file;
}
if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  process.umask(0o077);
  console.log(await snapshot(process.env.DB_FILE, process.argv[2]));
}
