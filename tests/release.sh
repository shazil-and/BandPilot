#!/usr/bin/env bash
# Use a disposable checkout with Node 24, Chromium, Python Playwright, FFmpeg,
# NumPy and axe-core installed as described in Deployment.md.
set -euo pipefail
cd "$(dirname "$0")/.."
: "${AXE_PATH:?Set AXE_PATH to the installed axe.min.js}"
test -s "$AXE_PATH"
if curl --silent --max-time 2 http://127.0.0.1:3000/healthz >/dev/null; then
  echo 'Port 3000 is occupied. Use a separate QA environment.' >&2
  exit 1
fi
unset GROQ_API_KEY ADMIN_TOTP_SECRET VERIFY_EMAIL SEARCH_INDEX APP_URL ADMIN_EMAIL ADMIN_INVITE OPENAI_API_KEY LOCAL_AI ALLOW_GUEST_AI \
  STRIPE_SECRET_KEY STRIPE_WEBHOOK_SECRET RESEND_API_KEY MAIL_FROM NODE_ENV DB_FILE
npm run check
node tests/public.mjs
node tests/production.mjs
node tests/recovery.mjs
node tests/load.mjs
npm audit --omit=dev
python tests/audio_check.py
DB_FILE=:memory: PORT=3000 node server.mjs &
pid=$!
trap 'kill "$pid" 2>/dev/null || true; wait "$pid" || true' EXIT
for n in {1..60}; do
  kill -0 "$pid"
  if curl -fsS --max-time 2 http://127.0.0.1:3000/healthz >/dev/null 2>&1; then break; fi
  sleep 1
done
kill -0 "$pid"
curl -fsS http://127.0.0.1:3000/healthz
for suite in dropdowns reflow reading-check polish advanced guides routes design tour visual personal profile admin path learning library listening exams series browser tutor-stop ai-browser; do
  echo "Running $suite"
  python "tests/$suite.py"
done
