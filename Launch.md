# BandPilot launch guide
 
> The [step-by-step Docker deployment guide](Deploy.md) includes Groq and Resend setup, HTTPS, backups and verification. All 25 library links passed the latest follow-up check. See [Library verification](Library-check.md).

This release is for staging. The public learning pages, account tools and integrations are implemented. A public domain, service accounts and operational checks are still required for a live launch. This guide supersedes earlier configuration notes in the included documents.

## Run the release

Use Node 24. From the extracted bandpilot directory run `npm ci`, `npm run check` and `npm start`. Visit http://localhost:3000/ielts for the public courses or http://localhost:3000/app for the learner experience. The production homepage is a public course entry point. Development keeps the learner experience at the root too.

For a production build follow [Deployment](Deployment.md). Use one Node instance with private persistent SQLite storage, a TLS proxy and secrets from your hosting provider. Never place secrets in the client bundle or in chat. Keep the application port behind the proxy. Set TRUST_PROXY_HOPS to the exact number of trusted proxies and have the edge replace forwarded headers. The example below assumes one proxy.

```ini
NODE_ENV=production
APP_URL=https://study.example.org
DB_FILE=/data/students.sqlite
TRUST_PROXY_HOPS=1
LOCAL_AI=0
ALLOW_GUEST_AI=0
VERIFY_EMAIL=1
SEARCH_INDEX=0
```

Replace the example origin with your real HTTPS origin without a trailing slash. Set the mail secrets before enabling verification. To load an untracked local file, use `node --env-file=.env server.mjs`. Keep the file private. Plain npm start reads exported variables.

## Credentials and tests

| Service | Server settings | Before opening access |
|---|---|---|
| [Groq](https://console.groq.com/keys) | GROQ_API_KEY | Set LOCAL_AI=0. Test sign-in, streaming, stop and retry, writing feedback, recording and transcription with consented examples. Check limits in the provider dashboard. |
| [Resend](https://resend.com/api-keys) | RESEND_API_KEY and MAIL_FROM | Verify the sending domain. Test signup, code expiry and password reset. VERIFY_EMAIL=1 requires verification for new learners and for existing unverified accounts at their next login. |
| Staff access | ADMIN_EMAIL, ADMIN_INVITE and ADMIN_TOTP_SECRET | Reserve a new staff email. Enrol a private authenticator and register once. Remove ADMIN_INVITE and restart. Verify staff login and learner denial. |
| [Stripe](https://dashboard.stripe.com/test/apikeys), optional | STRIPE_SECRET_KEY and STRIPE_WEBHOOK_SECRET | Leave both blank for a free site. Hosted checkout is a recurring subscription. Test the portal and signed subscription events at /webhook before enabling billing. |
| Google Search | No API key | Verify domain ownership in Search Console by DNS. Enable indexing only on the final hostname. |

Generate the invitation with `openssl rand -hex 32`. Generate a separate authenticator secret in a private terminal with the following command. Store it in the server secret manager and add it to the staff authenticator as a time-based account using SHA-1, six digits and 30 seconds. Protect a recovery copy separately.

```sh
node --input-type=module -e "import {Secret} from 'otpauth'; console.log(new Secret({size:20}).base32)"
```

Open My account and choose Create account. Use the reserved email and invitation. Leave the email code blank to request a code, then supply the email code and a fresh authenticator code. A staff code can only be used once. The staff account handles moderation and administration together. Never share it among tutors.

## Learner workflows

- Progress compares the latest three scored timed attempts per skill in the selected track. An empty skill has no estimate. Scored work can include self-ratings. This is a planning aid, not an official result.
- Study plan offers a revision using gaps against the target, recurring weak sections and unresolved lesson mistakes. Learners can keep their current schedule. A new placement resets the adaptation.
- Version history covers lesson notes and text, workshop drafts and mock essays. Up to six previous versions per item are available. The profile budget is 120 versions and 90,000 characters. Versions over 30 days old disappear and are pruned on subsequent edits. Backups need a separate deletion schedule.
- Mock tests include an optional server connection, playback and microphone check. Device-check recordings stay in the browser. Test actual phones, headset changes and permission denial before launch.
- Learners can submit selected text to staff for a review. Staff can return feedback and an optional band. Audio is excluded. The queue prioritises pending work without estimates. Two requests per month are available when staff review is configured. With billing enabled this requires Premium.

## AI and privacy

Groq uses GPT-OSS 20B for tutor replies and writing feedback. Whisper Large V3 Turbo transcribes speech for language feedback. A transcript cannot establish pronunciation or a complete speaking band. Use a qualified examiner for that. No OpenAI key is needed for Groq. The optional separate OpenAI configuration requires OPENAI_API_KEY with Groq unset and local inference disabled.

Free-tier limits and available models may change. Check [rate limits](https://console.groq.com/docs/rate-limits), [structured outputs](https://console.groq.com/docs/structured-outputs) and [speech recognition](https://console.groq.com/docs/speech-to-text). The local model takes precedence when LOCAL_AI=1. Four initial English prompts in the default local coaching mode use written lessons. Other local prompts depend on available compute.

Staff can inspect the latest 100 finished AI requests since process start, failure count and 95th percentile completion time. Timing records contain no prompts. These are internal measurements. Configure external uptime, latency, disk space, AI quota and backup alerts separately. The metrics reset at restart.

Review provider data handling, regional and age restrictions, consent, retention, learner deletion and accessibility with qualified reviewers. Tutor requests may include recent messages, mistake topics, goals and scores. Writing and speech review send submitted content to the selected provider. Publish your actual privacy and support policies before collecting learner data.

## Search rollout

There are 107 public HTML pages, including the production home, four skill hubs and 96 worked lessons. The other pages cover courses, test formats, planning, vocabulary, grammar and resources. The application shell is excluded from indexing. Authentication protects learner and staff data independently of crawler settings.

1. Confirm final HTTPS redirects, a single preferred hostname, correct canonical links and successful mobile rendering. Keep SEARCH_INDEX=0 on staging.
2. Set SEARCH_INDEX=1 on the production origin and restart. Clear any proxy caches. Inspect /robots.txt and /sitemap.xml. Submit the sitemap in [Search Console](https://search.google.com/search-console/about) and inspect representative URLs.
3. Monitor indexing, queries, click-through rate and Core Web Vitals. Improve articles based on learner needs and search impressions. Add attributable expert reviews, teaching credentials and original examples. Earn links through educational partnerships. No ranking or indexing is guaranteed.

See [Google Search Essentials](https://developers.google.com/search/docs/essentials), [SEO Starter Guide](https://developers.google.com/search/docs/fundamentals/seo-starter-guide) and [JavaScript SEO](https://developers.google.com/search/docs/crawling-indexing/javascript/javascript-seo-basics).

## Release gates

Run tests/release.sh from a disposable checkout using the prerequisites in Deployment.md. The public crawl uses a temporary production configuration. Provider and identity tests simulate remote services. Test live mail and AI separately. Keep billing off until duplicate, delayed and out-of-order events, upgrades, cancellation, failed payment and refund handling have been verified in Stripe test mode.

Run daily encrypted off-host backups, perform a restore drill, validate rollback, rehearse deployment on the final host and load-test expected traffic. Arrange independent security and IELTS teaching reviews before claiming exam equivalence. BandPilot is independent. Recordings include synthetic voices. Practice estimates have not been calibrated against official exam results.

## Verification record for this build

- All 28 Node tests passed. Groq chat streaming, structured grading, speech transcription, email delivery and staff code validation used isolated fixtures. No live provider credentials were supplied.
- The browser sweep covered 45 application routes at widths of 320, 390, 825, 1051 and 1280 pixels, with automated axe checks at desktop width. Targeted checks included placement, learner sync, admin suspension, moderation, mock audio and writing review. Simulated microphones and automated checks cannot establish physical-device compatibility or full accessibility.
- The production crawl found 107 public pages with unique titles and descriptions. Canonical links, sitemap coverage, JSON-LD parsing, application noindex directives and an unknown lesson returning 404 passed. This is a local test, not evidence of a Google ranking.
- All 25 publisher URLs returned HTTP 200 on follow-up. See Library-check.md.
- Production header, cache, audio range, session, rate limiting and restart tests passed. The SQLite snapshot and isolated recovery test passed. A local 120-request smoke test with eight workers returned 120 expected responses across the homepage, health, session and audio endpoints. This does not measure AI service speed or production capacity.
