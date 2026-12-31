# BandPilot

[Live BandPilot](https://bandpilot.shazi-tech-1764.chatgpt.site) · [Hosted edition source](sites/README.md)

The repository root contains the standalone Node application. The sites directory contains the separately built Sites edition.

[Set up Google sign-in, Groq and the admin panel](Launch-checklist.md)

**An independent IELTS study platform for Academic and General Training.** Learners set an exam goal, follow a daily plan, practice individual skills and review timed tests in one place.

![BandPilot demo dashboard with lesson progress, daily tasks and study activity](docs/dashboard.png)

[Study plan](docs/plan.png) · [Mock exam](docs/mocks.png) · [Project brief](docs/BandPilot.pdf) · [Release checks](Production-check.md) · [Deployment](Deploy.md)

## What the project demonstrates

- **Personalized learning.** A short placement check, daily time budget and exam goal guide a path through 96 lessons across four skills.
- **Timed practice.** Twenty full mock papers combine audio, reading passages, writing tasks and speaking prompts. Learners can revisit audio linked to an answer.
- **Reliable progress.** React flushes pending edits on navigation. Express and SQLite use revision checks to recognize a retried save and protect changes from another tab.
- **Account controls.** Learners can end other sessions. Staff tools use server-side role checks and support multi-factor authentication.
- **Optional AI.** Tutor and feedback features can use a local model or a hosted provider. The core practice bank runs without provider keys.

Band estimates are for practice. The project is a locally tested pilot and is independent of the official IELTS providers.

## Code tour

| Area | Start here |
| --- | --- |
| Learner UI and study sessions | [main.jsx](main.jsx), [study.jsx](study.jsx) |
| Mock paper assembly | [series.js](series.js), [question bank](bank/series) |
| Data integrity | [draft-flush.js](draft-flush.js), [server.mjs](server.mjs), [resilience tests](tests/resilience.py) |
| Feedback and account services | [ai.mjs](ai.mjs), [services.mjs](services.mjs) |
| Continuous integration | [GitHub Actions](.github/workflows/checks.yml), [release suite](tests/release.sh) |

## Quick start

Install Node 24 and run the following from the project directory.

```sh
npm ci
npm run build
npm test
npm start
```

Visit http://localhost:3000. New visitors start with placement and can defer it. Choose Create account for a clean student profile. Guest records stay in the browser. Signed-in work is stored in students.sqlite. Set DB_FILE to a persistent, private location and back up that file. Serve this app with the Node server. Never expose the project root, database or environment files as static content.

## Personalisation

Placement collects goals and checks four skills. Listening and Reading use five answers each. Writing and Speaking use five self-checks each. The suggested stages are formative. No AI key is required. The learner profile stores goals, completed results, active drafts including draft text, and resource bookmarks. Placement audio stays in memory. Weekly scheduling weights skill gaps and recent lesson completions, reserves a light final day, and excludes the exam date and later days. Run `python tests/personal.py` after a build to verify account sync, audio, placement, layout and bookmarks using an isolated database.

## Courses and practice

Open /#Learn for four courses with 24 lessons each across six stages. Each has a highlighted example, reasoning, an exercise, a self-check and personal notes. Lesson notes, drafts and review dates live in the learner profile. Microphone recordings in guided lessons remain temporary. Learn and Practice are separate destinations. Mock tests retain the timed exam interface. The dashboard dial shows completed lessons. Band estimates are in Progress.

Run `python tests/learning.py` against the development preview to check lesson completion, saved drafts, speaking, review scheduling and offline export. Run `python tests/listening.py` for audio practice and timed playback.

## Student onboarding

See [Getting started](Getting-Started.md) for the learner guide. The 18-step tour runs at a learner’s first signed-in dashboard visit. Finishing or skipping saves that preference to the account. See [Google sign-in and staff setup](Google-setup.md) to configure authentication and the Contact inbox. Student photos are stored as cropped JPEGs in the existing profile state. The progress export includes this image when present.

## Activate the tutor and assessment

### Free local API

BandPilot runs Gemma 4 E2B IT through llama.cpp on the machine hosting the app. There is no provider account, API key or per-request fee. Your machine provides the memory and compute. Rented hosting can still incur charges.

After building, use a recent Linux x86-64 host with curl, tar, sha256sum, at least 5 GB free disk and preferably 12 GB RAM or more. In one terminal run `bash local-ai.sh`. This downloads and checks the runtime, quantized weights and audio projector (about 3.6 GB). They stay in `~/.cache/bandpilot` unless BANDPILOT_MODEL_DIR is set. The source ZIP excludes them. See the URLs and checksums in the script and review the model terms before redistribution. On other platforms use a compatible native llama.cpp build and the same launch arguments with the same model and projector.

When the model is ready, stop any existing web server and run `LOCAL_AI=1 npm start` in a second terminal. Reload the site and look for Local AI in AI Tutor. Keep both processes running. The model listens only on 127.0.0.1 port 3952. Never publish this port. Verify readiness with `curl http://localhost:3000/api/me` and check that ai and localAI are both true. Local mode never falls back to a paid provider.

Sign in to use local AI. A private demo may explicitly enable ALLOW_GUEST_AI=1, as in the shared development preview. Leave this off on public servers. The CPU configuration processes one request at a time and feedback can take several minutes. Audio support is experimental. Only send recordings with consent. Local means the BandPilot server, which can be a different computer from the browser. Student answers, recordings and tutor context are processed there. Use HTTPS and a trusted host.

### Optional hosted provider

To use OpenAI instead, disable local mode with LOCAL_AI=0 and set OPENAI_API_KEY in server secrets. This requires billing and model permissions. Defaults are OPENAI_MODEL=gpt-4o-mini and AUDIO_MODEL=gpt-audio. For development copy .env.example to .env and run `node --env-file=.env server.mjs`. Keep credentials out of the browser and source control. Sign in to use hosted AI. The selected provider receives the data described below.

### Using AI

1. Ask AI Tutor a question. In English, selected True/False/Not Given questions first use a built-in lesson labelled Reading lesson. Other local replies stream from Gemma. The service sends the prompt, selected coaching mode, language, target, track, current scores, recent error titles and up to four previous exchanges to the selected model. Use Clear conversation to remove local chat history. With AI disabled, the local lesson guide can suggest tips by topic.
2. Open Writing from Mock tests, enable AI review and submit both tasks. Text below 40 words is too short for automated review here. The server evaluates each task separately, with Task 2 counted twice. Use Revise draft to retry. Without AI, length and paragraph feedback still work.
3. Open Speaking from Mock tests over HTTPS or localhost. Enable audio review before recording. Stop each recording before moving on. The first 125 seconds of each consented answer are encoded as mono 16 kHz WAV in the browser and sent through the server to the selected model. The local app keeps audio in memory only for the session. Text feedback is saved. A full estimate requires two assessable responses in Part 1, the long turn, and two subsequent responses. The app averages the three parts equally as an internal practice heuristic. Silence or insufficient evidence should return no score. If an upload fails, retry before leaving. A refreshed page cannot restore the audio.
4. Test with non-sensitive material before inviting learners. Live responses, multilingual accuracy, provider availability, model access, cost and grading quality must be checked with your own account. Monitor provider usage and set project limits. AI feedback can be incorrect. Self-assessments and samples are not examiner scores.

## Practice library

Open Mock tests and choose a track, then a paper. The numbered series contains ten Academic and ten General Training practice papers. Both menus also offer the earlier starter paper, which shares Listening and Speaking across tracks. Short diagnostics are separate. Use the “Official samples, books and scoring guides” link to benchmark your work.

| Module | Each numbered paper |
| --- | --- |
| Listening | 40 questions across four synthetic recordings. Recordings total roughly 22–26 minutes per paper including pauses. Use the remaining time on the 30-minute clock for review. After submission select Replay answer to hear the relevant clip. |
| Academic Reading | Three adapted OpenStax selections, approximately 2,390–2,590 words in total, 40 questions in 60 minutes. |
| General Training Reading | Public notices, workplace documents and a longer adapted selection, approximately 2,174–2,238 words in total, 40 questions in 60 minutes. |
| Writing | A line graph, grouped bar chart, data table or letter, then an essay. 60 minutes. Task 2 has twice the weight of Task 1. |
| Speaking | 15 prompts including a cue card. Guided mode allows 4.5 minutes for familiar questions, one minute to prepare, two minutes to speak, 30 seconds for a follow-up and six minutes for discussion. Students move between questions within each part. |

The 80 recordings have separate scripts and six synthetic voices. Automated checks cover matching time ranges, distinct recordings and question text, and shared sequences of ten words across the transcripts. Standard announcements, task formats and some scenarios recur. Synthetic speech can sound uneven and neither the timing nor the difficulty has been calibrated against live papers. Use the linked official samples to practise other visuals, maps, diagrams, question types and real exam pacing. The scoring tables are estimates. Writing and Speaking need assessment. Without a complete AI assessment, enter appropriate instructor or self ratings on the results screen. Finish the writing rating before moving to Speaking. The final overall estimate requires four positive module ratings and rounds their mean to the nearest half band.

Use the dashboard to access 96 lessons with extra worked exercises, 300 vocabulary cards, 146,973 WordNet entries, 181 grammar questions and 24 workshops each with a writing prompt, speaking cue card and discussion question, study plans, a mistake notebook and saved work. Learn includes a downloadable offline HTML revision guide. The curriculum uses stable lesson IDs so existing bookmarks and notes continue to point to the original exercises. Lesson order and stage membership are defined in curriculum.js. Study plan offers a seven-day calendar export. Progress includes history and recent score trends. Print reports with the browser's Save as PDF option. Achievements offers a voluntary nickname leaderboard. Settings provides data export and password-confirmed account deletion.

## Optional services

### Activate the admin panel

1. Use a new, private staff email address. Set ADMIN_EMAIL and ADMIN_INVITE as server secrets before registration. Generate the invite privately with `openssl rand -hex 32`. Use a separate, unique account password. Nothing is preconfigured in this download.
2. Set APP_URL to your HTTPS origin in production. Use `node --env-file=.env server.mjs` to load a local environment file, or inject the values with your hosting provider and start normally.
3. Open My account → Create account. Use the reserved email and enter the secret under Staff invitation. A pre-existing student account cannot acquire the role just because its email matches. For upgrades, use a new reserved staff address. Remove ADMIN_INVITE after successful enrolment and restart with ADMIN_EMAIL still set.
4. Open My account → Admin panel or visit `/#Editor`. Search learners, revoke sessions, suspend or restore an account, review recent actions, publish supplementary lessons and short quizzes, inspect metrics and respond to submitted work. A teacher supplies the replies. Suspension prevents new logins and invalidates active sessions. It does not erase local data or block anonymous study.

The server checks the staff role in SQLite and the configured email for protected actions. Passwords use salted scrypt. Sessions use HTTP-only SameSite cookies and expire after 14 days. Configure HTTPS and restrict the server to a trusted origin. The administrative log stores staff and target emails for account actions. Set an appropriate retention policy before taking public registrations.

### Additional services

- Recovery email requires RESEND_API_KEY, MAIL_FROM on a verified sending domain, and APP_URL set to the HTTPS origin. Configure them before offering password recovery. Reset links expire after 15 minutes and sign out previous sessions.
- Subscriptions require STRIPE_SECRET_KEY, STRIPE_WEBHOOK_SECRET and APP_URL. Start in Stripe test mode. Enable the customer portal and send customer.subscription.created, customer.subscription.updated and customer.subscription.deleted events to /webhook. Checkout is hosted. No publishable key is required. Keep billing disabled until subscriptions, cancellations, duplicate and delayed events, refunds and entitlements have been independently tested. In hosted AI mode with billing off, signed-in learners have Pro AI quotas. Local inference does not use subscription quotas. Review requests are capped at two per month and require a configured staff account.
- For production add appropriate privacy notices, deletion and retention policies for third-party services, user verification, robust rate limits, backups, service monitoring and security review. App data sync uses whole-profile saves. Concurrent device edits can overwrite one another. A timed attempt has a server deadline when signed in but submission and answer checks run in the browser. Answer keys ship with the app. This is a learning tool, unsuitable for high-stakes certification.

## Verification and maintenance

Run `python tests/series.py` against the local server for a complete numbered-paper flow and `python tests/admin.py` for an isolated administration test. Run python tests/tour.py and python tests/library.py to verify the tour and extended learning activities. Run python tests/design.py against the running app for ten viewport checks, guide navigation and photo editing. Run python tests/profile.py for an isolated cross-login photo sync check. Run npm test for content integrity, score conversions, accounts, permissions, teacher review requests, data removal, deadline persistence, and simulated AI contract checks. Python Playwright with /usr/bin/chromium can run tests/exams.py and tests/browser.py against the local app. Run tests/ai-browser.py after building for an isolated in-memory test server with a simulated provider and fake microphone. Tests do not spend API credits or prove scoring accuracy. The default server never imports the simulated provider.

The build script assembles bank/papers.json from source texts and bank/items.js. Keep audio transcripts in sync with any newly recorded MP3s. Before claiming test equivalence, ask qualified IELTS teachers to review every item and response key, pilot unseen forms with learners across proficiency levels, compare predictions against independent human ratings and official benchmarks, and investigate systematic errors by question type and accent. Live adaptive interviews, commercial operations and statistical calibration remain outside this release.

## Credits

BandPilot uses original Lottie animations with lottie-web, Lucide icons, DM Sans, Plus Jakarta Sans and Source Serif 4 from Fontsource. The local runtime uses [llama.cpp](https://github.com/ggml-org/llama.cpp) and [Gemma 4](https://huggingface.co/google/gemma-4-E2B-it). The numbered listening series combines original conversations with adapted public information and OpenStax lectures. See [Audio credits](public/Audio-Credits.txt) and [voice model cards](public/credits) for sources and terms. The synthetic voices were rendered with Piper. This project has no official affiliation with IELTS.

## Reading sources and licences

The 40 long reading selections are abridged adaptations. Changes include excerpt selection, simplified formatting, removal of illustrations and references, additions of paragraph labels and occasional wording edits. The following OpenStax, Rice University editions were retrieved at archived commits carrying [Creative Commons Attribution 4.0 International](https://creativecommons.org/licenses/by/4.0/). The app links each passage to its source. The full licence is included in bank/series/OpenStax-LICENSE.txt. Follow each book link for its author and contributor list.

- [Astronomy 2e](https://openstax.org/details/books/astronomy-2e) · [Archived edition](https://github.com/openstax/osbooks-astronomy/tree/fa3d4454d9808c2f83c55771db8df26dc766800c)
- [Psychology 2e](https://openstax.org/details/books/psychology-2e) · [Archived edition](https://github.com/openstax/osbooks-psychology/tree/febbf062dc10089a5dc282f06615afa7e9f2e333)
- [Introduction to Sociology 3e](https://openstax.org/details/books/introduction-sociology-3e) · [Archived edition](https://github.com/openstax/osbooks-introduction-sociology/tree/271d004c081ace11d217cee755395ba74ff34bff)
- [U.S. History](https://openstax.org/details/books/us-history) · [Archived edition](https://github.com/openstax/osbooks-us-history/tree/0896b04abb2aab03212d5256d143c224940c7652)

The numbered series is assembled in series.js. Its runtime inputs ship with the project and need no content generation or extra API calls. The master transcripts, timed answer clips, attribution links and questions are in bank/series/audio.json. Keep those timings in sync with public/audio when replacing an MP3. Run python tests/audio_check.py with NumPy and FFmpeg to check the duration and signal of all 800 extracts. The project does not require speech synthesis models at runtime. The local tutor model is installed separately as described above.

Study library and Exam resources link to publisher-hosted materials. Free IELTS samples and descriptors remain subject to publisher terms. Open textbooks list their own licences. Their protected test papers and recordings are not included. See [IELTS scoring](https://ielts.org/take-a-test/your-results/ielts-scoring-in-detail) and [Cambridge preparation](https://www.cambridgeenglish.org/exams-and-tests/ielts/preparation/).

### Reference dictionary

The interactive dictionary under Vocabulary loads a local prefix file on demand. It uses the [WordNet 3.0 release](https://wordnetcode.princeton.edu/3.0/WordNet-3.0.tar.gz), with definitions, example sentences where available, and words from the same sense group. [Read the licence](public/lexicon/LICENSE.txt). Its 146,973 lower-case lookup keys include specialist terms, names and multiword phrases. The reference is general English and does not assign IELTS bands or guarantee complete coverage of modern usage. The 300 study cards are separate. Rebuild the static data from an extracted release by running `python bank/dictionary.py /path/to/WordNet-3.0` before the Vite build.

### Administrator checks

The account directory supports 12 entries per page, literal email searches and filters for account and login state. Signed in counts accounts with an unexpired session, including idle users. The role is checked on each request. Run `python tests/admin.py` locally with Chromium and Playwright to exercise the dashboard against an isolated database. Follow [Google and staff setup](Google-setup.md) before enabling access on your own domain.
