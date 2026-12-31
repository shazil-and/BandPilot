#!/usr/bin/env bash
# Guided setup on the operator's own Linux host. Never source the .env file.
set -euo pipefail
umask 077
cd "$(dirname "$0")"
case "${1:-setup}" in
 setup)
  command -v python3 >/dev/null
  docker compose version
  python3 - <<'PY'
import getpass,os,re,sys,base64,secrets
if os.path.lexists(".env"):
    sys.exit("Existing .env left untouched. Edit it privately and run bash free-host.sh check.")
with open("/dev/tty","w") as terminal, open("/dev/tty","r") as reader:
    def ask(prompt,secret=False,optional=False):
        while True:
            if secret:
                value=getpass.getpass(prompt+" ",stream=terminal)
            else:
                print(prompt,end=" ",flush=True,file=terminal)
                value=reader.readline()
                if not value: sys.exit("Setup cancelled.")
            value=value.strip()
            if optional and not value: return ""
            if re.fullmatch(r"[a-zA-Z0-9_.@+,=-]+",value):
                return value
            print("Enter one value without spaces, quotes or a URL scheme.",file=terminal)
    domain=ask("Your hostname (without https://)").lower()
    print("Register this exact Google redirect URI",file=terminal)
    print("https://"+domain+"/api/google/callback",flush=True,file=terminal)
    fields={
        "DOMAIN":domain,
        "HOSTED_AUTH":"google",
        "GOOGLE_CLIENT_ID":ask("Google OAuth web client ID"),
        "GOOGLE_CLIENT_SECRET":ask("Google OAuth secret (hidden)",True),
        "PILOT_EMAILS":ask("Your learner Gmail address or comma-separated tester emails"),
        "GROQ_API_KEY":ask("Groq key (hidden, press Enter to skip)",True,True),
        "SEARCH_INDEX":"0"
    }
    staff=ask("Separate administrator email (Enter to skip staff tools)",optional=True).lower()
    if staff:
        if staff in [v.lower() for v in fields["PILOT_EMAILS"].split(",")]:
            sys.exit("Use a different email for staff and Google learners.")
        fields["ADMIN_EMAIL"]=staff
        fields["ADMIN_INVITE"]=secrets.token_hex(32)
        fields["ADMIN_TOTP_SECRET"]=base64.b32encode(secrets.token_bytes(20)).decode()
        print("Save the invitation in a password manager and add the setup key to an authenticator (TOTP, 6 digits, 30 seconds).",file=terminal)
        print("Staff invitation",fields["ADMIN_INVITE"],file=terminal)
        print("Authenticator setup key",fields["ADMIN_TOTP_SECRET"],file=terminal,flush=True)
        if ask("Type SAVED when both are stored")!="SAVED":sys.exit("Setup cancelled.")
with open(".env","x") as out:
    for k,v in fields.items():print(k+"="+v,file=out)
    print("CONTACT_EMAIL=",file=out)
print("Private .env created. Review settings before starting the service.")
PY
  sh preflight.sh
  echo "To start the website, run bash free-host.sh up"
  ;;
 lock-staff)
  sh preflight.sh
  docker compose exec -T app node --input-type=module <<'JS'
import {DatabaseSync} from 'node:sqlite'
const email=process.env.ADMIN_EMAIL?.toLowerCase()
const db=new DatabaseSync(process.env.DB_FILE,{readOnly:true})
if(!email || !db.prepare("SELECT 1 FROM admins WHERE email=?").get(email))throw Error("Enroll the administrator first.")
JS
  python3 - <<'PY'
from pathlib import Path
import os,tempfile
p=Path('.env')
lines=p.read_text().splitlines()
if not any(line.startswith('ADMIN_INVITE=') for line in lines):raise SystemExit('No invite configured.')
with tempfile.NamedTemporaryFile('w',dir='.',delete=False) as out:
    for line in lines:print('ADMIN_INVITE=' if line.startswith('ADMIN_INVITE=') else line,file=out)
os.replace(out.name,p)
PY
  docker compose up -d --wait
  docker compose exec -T app node -e 'if(process.env.ADMIN_INVITE) throw Error("Remove any ADMIN_INVITE shell override and restart.")'
  echo "Staff registration is locked. Sign back in with your password and authenticator."
  ;;
 check) sh preflight.sh ;;
 up)
  sh preflight.sh
  docker compose up -d --build --wait --wait-timeout 180
  docker compose ps
  echo "Waiting for public HTTPS. If DNS is still propagating, retry bash free-host.sh verify later."
  sh verify.sh
  ;;
 verify) sh verify.sh ;;
 backup) bash nightly.sh ;;
 *) echo 'Use setup, check, up, verify, lock-staff or backup.' >&2; exit 2 ;;
esac
