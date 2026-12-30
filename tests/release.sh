#!/usr/bin/env bash
# Use a disposable checkout with Node 24, Chromium, Python Playwright, FFmpeg,
# NumPy and axe-core installed as described in Deployment.md.
set -euo pipefail
cd "$(dirname "$0")/.."
: "${AXE_PATH:?Set AXE_PATH to the installed axe.min.js}"
test -s "$AXE_PATH"
qa_port=${QA_PORT:-3000}
[[ "$qa_port" =~ ^[1-9][0-9]{3,4}$ && "$qa_port" -le 65535 ]] || exit 2
if curl --silent --max-time 2 "http://127.0.0.1:$qa_port/healthz" >/dev/null; then
  echo "Port $qa_port is occupied. Use a separate QA environment." >&2
  exit 1
fi
unset HOSTED_AUTH PILOT_EMAILS GOOGLE_CLIENT_ID GOOGLE_CLIENT_SECRET BANDPILOT_TEST_URL TRUST_PROXY_HOPS CONTACT_EMAIL GROQ_API_KEY ADMIN_TOTP_SECRET VERIFY_EMAIL SEARCH_INDEX APP_URL ADMIN_EMAIL ADMIN_INVITE OPENAI_API_KEY LOCAL_AI ALLOW_GUEST_AI \
  STRIPE_SECRET_KEY STRIPE_WEBHOOK_SECRET RESEND_API_KEY MAIL_FROM NODE_ENV DB_FILE
npm run check
node tests/public.mjs
node tests/production.mjs
node tests/mail.mjs
node tests/free-host.mjs
node tests/recovery.mjs
bash tests/archive.sh
node tests/load.mjs
npm audit --omit=dev
python tests/audio_check.py
DB_FILE=:memory: PORT="$qa_port" node server.mjs &
pid=$!
trap 'kill "$pid" 2>/dev/null || true; wait "$pid" || true' EXIT
for n in {1..60}; do
  kill -0 "$pid"
  if curl -fsS --max-time 2 "http://127.0.0.1:$qa_port/healthz" >/dev/null 2>&1; then break; fi
  sleep 1
done
kill -0 "$pid"
curl -fsS "http://127.0.0.1:$qa_port/healthz"
export BANDPILOT_TEST_URL="http://localhost:$qa_port"
for suite in check-learner resilience free-ui recovery-ui header studio google dropdowns reflow reading-check polish advanced guides routes design tour visual personal profile admin path learning library listening exams series browser tutor-stop ai-browser; do
  echo "Running $suite"
  python "tests/$suite.py"
done

if curl --silent --max-time 2 http://127.0.0.1:3977/healthz >/dev/null; then
 echo "Port 3977 is occupied" >&2
 exit 1
fi
DB_FILE=:memory: ADMIN_EMAIL=staff@example.org ADMIN_INVITE=testing-local-only PORT=3977 node server.mjs &
support_pid=$!
trap 'kill "$pid" "$support_pid" 2>/dev/null || true; wait || true' EXIT
sleep 1
kill -0 "$support_pid"
BANDPILOT_TEST_URL=http://127.0.0.1:3977 python tests/contact.py
