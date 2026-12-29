# Deploying BandPilot
 
> See [Launch.md](Launch.md) for current production settings, staff authentication, Groq and search indexing. Earlier release notes are historical.

This release supports a single Node 24 server with a private, persistent SQLite volume. Run it behind an HTTPS reverse proxy. Static hosting alone cannot run accounts, teacher review, AI or payments.

## Preflight

Run these commands with development dependencies available.

```sh
npm ci
npm run check
node tests/production.mjs
npm audit --omit=dev
```

The production test launches an isolated process on port 3919. It checks startup restrictions, response compression, cookies, audio byte ranges, restart persistence and rate limiting. With the development server running at localhost port 3000, use Python Playwright and Chromium to run `python tests/listening.py`, `python tests/exams.py` and `python tests/series.py`. The separate audio audit `python tests/audio_check.py` uses NumPy and FFmpeg.

## Start one instance

Replace the example origin with your public HTTPS origin. Exclude any path or trailing slash. Supply secrets through your hosting provider. Keep the example values for disabled integrations empty. Never copy a real environment file into a build context.

```sh
docker build -t bandpilot:release .
docker volume create bandpilot-data
docker run -d --name bandpilot --restart unless-stopped \
  -p 127.0.0.1:3000:3000 \
  -v bandpilot-data:/data \
  -e APP_URL=https://study.example.org \
  -e TRUST_PROXY_HOPS=1 \
  bandpilot:release
curl -fsS http://127.0.0.1:3000/healthz
```

The example assumes exactly one proxy that replaces incoming forwarding headers. Set the trusted hop count to match your topology. Keep direct access to the origin blocked. Forward Host, X-Forwarded-For and X-Forwarded-Proto. Preserve byte ranges, allow up to 6 MB for voice submissions and turn off response buffering for streaming AI requests. Set proxy timeouts to suit measured model response times. The app sets HSTS for one year in production. Verify HTTPS before exposing that domain.

For a native Node service run the preflight first. Supply NODE_ENV=production, APP_URL and an absolute DB_FILE on persistent storage owned by the service user. Start with `node server.mjs`. Use the same host for the optional free local AI service, bound to loopback as described in README.md. The container does not bundle model files. Container loopback is separate from host loopback. For the local model in containers use a private shared network namespace. Do not expose the inference port publicly. Guest AI must remain disabled in production.

## Before accepting learners

- Verify HTTPS, microphone permissions and gapless audio transitions on the browsers and devices you support. Test a new account, save, reload, sign out and password recovery. Configure Resend if you offer recovery. Protect admin credentials and use a unique invitation secret.
- Run a load test at the expected peak, especially for long audio streams and AI. Place abuse protection at the edge. Application limits are per process. Keep one replica and local storage until persistence, rate limits and concurrent profile updates support horizontal scaling.
- Monitor uptime, failed requests, volume space, restore times and AI service errors separately. The health endpoint covers the database and app shell. Back up SQLite with its online backup API or SQLite's .backup command. Encrypt backups, keep a copy off-host and test restoration. Copying just the live main database file can omit recent WAL transactions.
- Review privacy notices, consent, retention, user verification, payment webhooks, accessibility and third-party content licences. Keep paid plans off until Stripe test events and refunds have been verified. Arrange independent security and teaching reviews before launch.
- Preserve the previous image and a tested backup before each rollout. Restore any incompatible database into a separate volume before reverting the service. Verify an existing learner's progress after a rollback.

All band scores are estimates. Answer keys are delivered to the learner's browser. These exercises are designed for practice. The site is independent of IELTS and has no official calibration.

## Profile updates and rollout

This build adds one SQLite column, users.revision, on first startup. Existing accounts receive independent revision tokens. Deploy the client and API together. Old open tabs will need to reload. New clients send their current revision in If-Match, update it after a successful save, and show the learner a warning on a conflict. A missing token returns HTTP 428. A stale token returns HTTP 412. The learner can download their local draft as JSON before reloading. The file contains private data. It is a reference copy and there is no automatic merge or import.

## Backup and restore

Use the same Node 24 runtime and service user as the app. Point DB_FILE at the existing private database and supply a separate private destination with enough free space.

```sh
DB_FILE=/data/students.sqlite node backup.mjs /backups
```

Each run creates a new directory and returns the snapshot path after SQLite integrity and foreign key checks. Treat a nonzero exit as a failed backup. The snapshot contains private learner data and active sessions. Protect the destination with access controls, encryption and a retention policy. For Docker, mount the backup location separately with write access for the node user. Schedule backups outside the app and monitor failures.

Use `node tests/recovery.mjs` for the automated drill with disposable data. For a real incident, isolate a copy of a verified snapshot in a new volume. Stop writes, preserve the old volume and keep the restore isolated from public traffic. Check the restored database and invalidate restored sessions and password resets before allowing access. Verify a known consenting test account, admin controls and progress. Switch traffic only after these checks. Require fresh sign-in.

## Repeatable QA

After `npm ci` and `npm run check`, run the following from the project root with Node 24. The load check uses eight workers against an isolated localhost server with an empty database. It does not predict real learner capacity or AI throughput.

```sh
node tests/production.mjs
node tests/recovery.mjs
node tests/load.mjs
```

Browser tests use Python with Playwright and Chromium at /usr/bin/chromium. Start a separate development instance with disposable data on port 3000. Use `DB_FILE=:memory: node server.mjs`. Start the browser checks in another shell. Keep test credentials and provider fixtures separate from production.

```sh
npm install --prefix ../qa-tools --no-save --ignore-scripts axe-core@4.14.1
AXE_PATH=../qa-tools/node_modules/axe-core/axe.min.js python tests/routes.py
for test in design tour visual personal profile admin path learning library listening exams series browser tutor-stop ai-browser
do
  python "tests/$test.py" || exit 1
done
python tests/audio_check.py
```

The route check covers five widths and runs axe on desktop when AXE_PATH is set. Use a keyboard, a screen reader and physical mobile devices for manual checks. The audio script requires FFmpeg and NumPy. The AI browser test runs against an isolated simulated provider. Check real model behaviour and data handling separately.

To run these checks in order on a clean CI worker with the prerequisites installed and port 3000 free, use `AXE_PATH=../qa-tools/node_modules/axe-core/axe.min.js bash tests/release.sh`. This runs a build, starts a disposable server for browser tests and shuts it down on exit. It does not publish a release.
