#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
umask 077
tmp=$(mktemp -d /tmp/bandpilot-archive.XXXXXXXX)
export GNUPGHOME="$tmp/keys" BACKUP_DIRECTORY="$tmp/copies"
mkdir "$GNUPGHOME" "$BACKUP_DIRECTORY"
trap 'gpgconf --kill gpg-agent || true; rm -rf -- "$tmp"' EXIT
gpg --batch --pinentry-mode loopback --passphrase '' --quick-gen-key test@example.invalid rsa2048 encr 1d
BACKUP_RECIPIENT=$(gpg --list-keys --with-colons | awk -F: '$1=="fpr"{print $10;exit}')
export BACKUP_RECIPIENT
node --input-type=module - "$tmp/live.sqlite" <<'JS'
import { DatabaseSync } from 'node:sqlite';
const db=new DatabaseSync(process.argv[2]);
db.exec("CREATE TABLE users(email,state); INSERT INTO users VALUES('fixture','saved');CREATE TABLE sessions(token);CREATE TABLE resets(token);CREATE TABLE verify_codes(code);INSERT INTO sessions VALUES('active');INSERT INTO resets VALUES('old');INSERT INTO verify_codes VALUES('otp');");
db.close();
JS
copy=$(bash archive.sh export <"$tmp/live.sqlite")
file=$(bash archive.sh restore "$copy")
[[ $(stat -c %a "$file") == 600 ]]
node --input-type=module - "$file" "$tmp/live.sqlite" <<'JS'
import { DatabaseSync } from 'node:sqlite';
import assert from 'node:assert/strict';
for (const [i,path] of process.argv.slice(2).entries()){
 const db=new DatabaseSync(path,{readOnly:true});
 assert.equal(db.prepare("SELECT state FROM users").get().state,"saved");
 for (const table of ['sessions','resets','verify_codes'])
   assert.equal(db.prepare("SELECT COUNT(*) n FROM "+table).get().n,i);
 db.close();
}
JS
head -c 72 "$copy" >"$tmp/incomplete.gpg"
if bash archive.sh restore "$tmp/incomplete.gpg" 2>/dev/null;then exit 1;fi
[[ $(find "$BACKUP_DIRECTORY" -name '*.sqlite' | wc -l) == 1 ]]
# Substitute a disposable local volume for the Compose service.
mkdir "$tmp/bin"
export PATH="$tmp/bin:$PATH" VOLUME="$tmp" DB_FILE="$tmp/live.sqlite"
cat >"$tmp/bin/docker" <<'STUB'
#!/bin/bash
set -eu
[[ "$1 $2 $3 $4" == "compose exec -T app" ]]
if [[ $5 == node ]]; then
 node -e "${7//\/data\/snapshots/$VOLUME\/snapshots}" | sed "s|$VOLUME/snapshots|/data/snapshots|"
elif [[ $5 == cat ]];then
 cat "$VOLUME/${6#/data/}"
 exit "${READ_STATUS:-0}"
else exit 1; fi
STUB
chmod 700 "$tmp/bin/docker"
env -u BACKUP_DIRECTORY -u BACKUP_RECIPIENT sh nightly.sh
[[ $(find "$BACKUP_DIRECTORY" -name '*.gpg' | wc -l) == 1 ]]
sh nightly.sh
[[ $(find "$BACKUP_DIRECTORY" -name '*.gpg' | wc -l) == 2 ]]
if READ_STATUS=1 sh nightly.sh;then exit 1;fi
[[ $(find "$BACKUP_DIRECTORY" -name '*.gpg' | wc -l) == 2 ]]
echo 'Encrypted export, isolated recovery, session invalidation and truncated input rejection passed.'
