#!/usr/bin/env bash
# Snapshot only after the database is healthy. Keep local files private.
[ -n "${BASH_VERSION:-}" ] || exec /bin/bash "$0" "$@"
set -euo pipefail
umask 077
cd "$(dirname "$0")"
latest=$(docker compose exec -T app node -e '
const fs = require("node:fs");
const dir="/data/snapshots";
(async ()=>{
 const {snapshot}=await import("./backup.mjs");
 const latest=await snapshot(process.env.DB_FILE,dir);
 console.log(latest);
 const names=fs.readdirSync(dir,{withFileTypes:true}).filter(e=>e.isDirectory()&&/^bandpilot-\d{4}-\d\d-\d\dT[\d.-]+Z-[a-zA-Z0-9]{6}$/.test(e.name)).map(e=>e.name).sort();
 for(const name of names.slice(0,-14)){
  const folder=dir+"/"+name;
  if(folder===latest.slice(0,latest.lastIndexOf("/")))continue;
  const files=fs.readdirSync(folder);
  if(files.length===1&&files[0]==="students.sqlite"){
   fs.unlinkSync(folder+"/students.sqlite");
   fs.rmdirSync(folder);
  }
 }
})().catch(e=>{console.error("Snapshot failed",e.message);process.exitCode=1})
')
[[ "$latest" =~ ^/data/snapshots/bandpilot-[a-zA-Z0-9.-]+/students.sqlite$ ]] || exit 1
printf '%s %s\n' "$(date -u +%FT%TZ)" "$latest"
if [[ -n ${BACKUP_RECIPIENT:-} || -n ${BACKUP_DIRECTORY:-} ]]; then
 bash ./archive.sh export "$latest"
fi
