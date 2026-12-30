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
import getpass,os,re,sys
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
    domain=ask("Your free hostname (without https://)").lower()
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
with open(".env","x") as out:
    for k,v in fields.items():print(k+"="+v,file=out)
    print("CONTACT_EMAIL=\nADMIN_EMAIL=\nADMIN_INVITE=\nADMIN_TOTP_SECRET=",file=out)
print("Private .env created. Review settings before starting the service.")
PY
  sh preflight.sh
  echo "To start the website, run bash free-host.sh up"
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
 *) echo 'Use setup, check, up, verify or backup.' >&2; exit 2 ;;
esac
