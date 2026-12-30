#!/usr/bin/env bash
# Encrypt a verified snapshot from stdin, or restore a trusted encrypted copy.
set -euo pipefail
umask 077
cd "$(dirname "$0")"
command -v gpg >/dev/null
root=${BACKUP_DIRECTORY:?Set an absolute private BACKUP_DIRECTORY outside the application}
[[ "$root" = /* ]] || exit 2
root=$(realpath -e "$root")
case "$root/" in "$PWD/"*) echo "Choose a directory outside the application." >&2; exit 2;; esac
[[ -d "$root" && -O "$root" && $(stat -c %a "$root") == 700 ]] || {
 echo "Use a private directory owned by the current operator with permissions 0700." >&2; exit 2;
}
case "${1:-}" in
 export)
  [[ ${BACKUP_RECIPIENT:-} =~ ^([[:xdigit:]]{40}|[[:xdigit:]]{64})$ ]] || {
   echo "Set BACKUP_RECIPIENT to the full verified GPG fingerprint." >&2; exit 2;
  }
  stage=$(mktemp "$root/.pending-XXXXXXXX")
  trap 'rm -f -- "$stage"' EXIT
  read_snapshot() {
   if [[ $# == 0 ]]; then
    cat
   elif [[ $# == 1 && "$1" =~ ^/data/snapshots/bandpilot-[a-zA-Z0-9.-]+/students.sqlite$ ]]; then
    docker compose exec -T app cat "$1"
   else
    return 2
   fi
  }
  read_snapshot "${@:2}" | gpg --batch --no-auto-key-locate --trust-model always --recipient "$BACKUP_RECIPIENT" --encrypt >"$stage"
  target="$root/bandpilot-$(date -u +%Y%m%dT%H%M%SZ)-${stage##*-}.sqlite.gpg"
  ln -- "$stage" "$target"
  printf '%s\n' "$target"
  ;;
 restore)
  [[ $# == 2 && "$2" == /* && -f "$2" ]] || { echo "Supply the absolute path to a trusted encrypted archive." >&2; exit 2; }
  folder=$(mktemp -d "$root/recovery-XXXXXXXX")
  stage="$folder/unverified.sqlite"
  trap 'rm -f -- "$stage" "$stage-wal" "$stage-shm" "$stage-journal"; rmdir "$folder" 2>/dev/null || true' EXIT
  gpg --decrypt -- "$2" >"$stage"
  node --input-type=module - "$stage" <<'JS'
import { DatabaseSync } from 'node:sqlite';
const db = new DatabaseSync(process.argv[2]);
try {
  db.exec('PRAGMA trusted_schema=OFF; PRAGMA foreign_keys=ON;');
  const check = () => {
    if(db.prepare('PRAGMA integrity_check').get()?.integrity_check !== 'ok' ||
       db.prepare('PRAGMA foreign_key_check').get()) throw Error('Snapshot integrity check failed');
  };
  check();
  db.prepare('SELECT email,state FROM users LIMIT 0').all();
  db.exec('PRAGMA journal_mode=DELETE; BEGIN IMMEDIATE; DELETE FROM sessions;');
  for(const table of ['resets','verify_codes']){
    if(db.prepare("SELECT 1 FROM sqlite_master WHERE type='table' AND name=?").get(table))
      db.exec('DELETE FROM '+table);
  }
  db.exec('COMMIT');
  check();
} finally { db.close(); }
JS
  mv -- "$stage" "$folder/students.sqlite"
  printf '%s\n' "$folder/students.sqlite"
  ;;
 *) echo 'Use export or restore.' >&2; exit 2;;
esac
