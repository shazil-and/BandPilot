#!/bin/sh
# Inspect the resolved Compose configuration without printing secret values.
set -eu
cd "$(dirname "$0")"
python3 - <<'PY'
from pathlib import Path
import json, re, subprocess, sys
config = Path(".env")
if config.is_symlink() or not config.is_file():
    sys.exit("Create a private .env from free-host.env.example or .env.deploy.example in the project directory.")
if config.stat().st_mode & 0o077:
    sys.exit("Restrict .env first with chmod 600 .env")
try:
    result = subprocess.run(["docker","compose","config","--format","json"],capture_output=True,timeout=30)
    if result.returncode:
        sys.exit("Compose configuration failed. Check Docker Compose and DOMAIN.")
    services = json.loads(result.stdout)["services"]
    app = services["app"]
    env = app["environment"]
    domain = services["gateway"]["environment"]["DOMAIN"]
except (OSError,subprocess.TimeoutExpired,ValueError,KeyError):
    sys.exit("Check Docker Compose and the app and gateway services.")
errors=[]
def check(ok,message):
    if not ok: errors.append(message)
def hostname(value):
    return (len(value)<=253 and re.fullmatch(r"(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}",value,re.I)
        and not re.search(r"(?:^|\.)(example\.(com|org|net)|invalid|localhost|test|local)$",value,re.I))
def email(value):
    prefix,_,host=value.rpartition("@")
    return re.fullmatch(r"[^@\s<>]+",prefix) and hostname(host)
gateway = services["gateway"]["environment"]
check(all("app" in gateway.get(key,"").split(",") for key in ("NO_PROXY","no_proxy")),"Allow the gateway to reach app directly in both proxy exclusion lists.")
check(hostname(domain) and env.get("APP_URL")=="https://"+domain,"Set DOMAIN to your actual public hostname without https or a path.")
mode=env.get("HOSTED_AUTH")
check(mode in ("email","google"),"Choose HOSTED_AUTH=email or google.")
google_only=mode=="google"
if google_only:
    check(bool(env.get("GOOGLE_CLIENT_ID") and env.get("GOOGLE_CLIENT_SECRET")),"Google-only mode requires the OAuth client ID and secret.")
    check(not env.get("RESEND_API_KEY") and not env.get("MAIL_FROM"),"Keep mail settings blank until switching to email mode.")
    if env.get("PILOT_EMAILS","").strip():
        check(all(email(e.strip()) and e.strip().lower()!=env.get("ADMIN_EMAIL","").strip().lower() for e in env["PILOT_EMAILS"].split(",")),"Use valid pilot emails separate from staff.")
    else: print("All verified Google learners can register. Set PILOT_EMAILS to limit account creation.")
else:
    check(not env.get("PILOT_EMAILS","").strip(),"Remove PILOT_EMAILS before opening email registration.")
    check(email(env.get("MAIL_FROM","")),"Use a plain MAIL_FROM address on the verified sending domain.")
for key,prefix in [("GROQ_API_KEY","gsk_"),("RESEND_API_KEY","re_")]:
    value=env.get(key,"")
    if key=="RESEND_API_KEY" and google_only: continue
    if key=="GROQ_API_KEY" and not value:
        print("Hosted AI is disabled. Lessons and mock exams remain available.")
        continue
    check(value.startswith(prefix) and len(value)>=20 and not re.search(r"\s|replace|your_key",value,re.I),"Check the format of "+key+".")
for key in ("CONTACT_EMAIL","ADMIN_EMAIL"):
    if env.get(key): check(email(env[key]),"Check "+key+".")
if any(env.get(k) for k in ("ADMIN_EMAIL","ADMIN_INVITE","ADMIN_TOTP_SECRET")):
    check(bool(env.get("ADMIN_EMAIL")) and re.fullmatch("[A-Z2-7]{32}",env.get("ADMIN_TOTP_SECRET","")),"Configure ADMIN_EMAIL and the 32-character Base32 staff key from Deploy.md.")
    if env.get("ADMIN_INVITE"): check(len(env["ADMIN_INVITE"])>=32,"Generate a longer ADMIN_INVITE.")
    else: print("Confirm staff enrollment is complete. New staff registration is disabled.")
else: print("Staff tools are disabled. Configure the administrator before inviting learners.")
check(bool(env.get("GOOGLE_CLIENT_ID"))==bool(env.get("GOOGLE_CLIENT_SECRET")),"Set both Google OAuth credentials or leave both empty.")
if env.get("GOOGLE_CLIENT_ID"): check(env["GOOGLE_CLIENT_ID"].endswith(".apps.googleusercontent.com"),"Check GOOGLE_CLIENT_ID.")
check(env.get("SEARCH_INDEX") in ("0","1"),"Use 0 or 1 for SEARCH_INDEX.")
check(all(env.get(k)==v for k,v in {"TRUST_PROXY_HOPS":"1","LOCAL_AI":"0","ALLOW_GUEST_AI":"0"}.items()),"Check email verification, guest AI and proxy settings.")
check(any(v.get("target")=="/data" and not v.get("read_only") and v.get("type") in ("volume","bind") for v in app.get("volumes",[])),"Mount persistent writable storage at /data.")
check(app.get("read_only") and not app.get("ports"),"Keep the app read-only and expose only the HTTPS gateway.")
if errors:
    for error in errors: print("Check failed - "+error,file=sys.stderr)
    sys.exit(1)
print("Configuration checks passed. Verify DNS and the enabled services after startup.")
PY
