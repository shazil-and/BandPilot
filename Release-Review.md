# BandPilot release review
 
> See [Launch.md](Launch.md) for current production settings, staff authentication, Groq and search indexing. Earlier release notes are historical.

**Decision**  Suitable for a supervised pilot after deployment configuration. A public launch still needs the checks below. This is an independent practice platform. It has no validated prediction of an official score.

## Main blocker for interactive coaching

One live request for a graph vocabulary alternative took **262 seconds** to generate 58 tokens on the shared CPU while browser checks ran. It eventually suggested “rise” and gave an example, although the request asked for one word. This single measurement is a warning about latency and instruction following. It cannot predict normal production performance. Measure time to first token and completion on a dedicated worker with realistic concurrency before opening AI coaching to a cohort. Keep the core courses available independently.

The tutor now offers **Stop reply** while a response is pending. Stopping restores the question for editing or retry, and navigating away aborts the pending client request. The local streaming route propagates disconnects to its inference request. Stopping a third-party request may still incur provider charges.

## Changes verified in this release

- Profile updates use an atomic version check. If another device has already saved a newer snapshot, the learner sees a warning and can download a private copy of their unsynced work. Reloading uses the server version. A downloaded copy cannot yet be merged automatically.
- A signed-in learner gets a browser warning before closing a tab with a pending save. Reconnection retries unsynced work. A forced browser shutdown can still lose work.
- The leaderboard now counts the 96 distinct curriculum lessons, excludes unknown IDs and duplicate completions, and hides suspended accounts. Progress is learner-reported. Do not use rankings for prizes or credentials.
- Saved resources can be reopened from Saved as well as the study library. The paid checkout offer stays hidden when billing is disabled. Broken routes offer a way back to the dashboard.
- Added keyboard navigation to the main content, mobile menu focus handling, accessible control names, selected-day contrast, reduced motion and loading and recovery states. Course, study tool and library code are loaded on demand.
- Backup tooling verifies SQLite snapshots. The restore drill uses a temporary database and exercises migration of an existing learner.

## Evidence

| Area | Local result |
| --- | --- |
| Node tests | 25 passed, including profile concurrency, scoring, content integrity, study scheduling, access checks and simulated AI contracts |
| Route sweep | 44 routes measured at 320, 390, 825, 1051 and 1280 CSS pixels. Rechecked the four affected plans and resource views, including the new saved filter. Automated axe-core checks on desktop using WCAG 2.0 and 2.1 A and AA tags. These checks cover sampled states and cannot establish accessibility compliance. |
| Production mode | HTTPS configuration checks, secure session cookies, cache and compression headers, audio byte ranges, restart persistence and rate limits passed |
| Recovery | Restored a live WAL snapshot in isolation. Two concurrent writers using the same revision produced one success and one conflict. |
| Container | Built a local production image and applied the final changed application files in a local image layer. Verified startup, HTML, a JavaScript asset, audio, health and production-mode profile responses with external networking disabled. |
| HTTP smoke test | 120 successful localhost requests with eight workers. Median 185 ms and p95 700 ms under shared test load. This excludes model inference, external networking, production data and large numbers of simultaneous exam sessions. |
| Mock recordings | FFmpeg decoded 80 recordings. Duration checks and audio presence passed for 800 answer windows. These tests do not measure accents, human naturalness or question validity. |
| Learner flows | Placement, resume, second-device conflict, backup download, bookmarks, notes, photo sync, lessons, mobile playback, both exam tracks, microphone capture with a simulated device, autosave and self-ratings passed. |
| Administration and AI | Admin access, suspension and restoration passed. Tutor, essay and speech browser flows used a simulated provider. Stop and resend passed in a separate delayed-response test at 320 px. Quality and model calibration were not scored. |
| Dependencies | npm audit reported zero known vulnerabilities in production dependencies at check time. This is a dependency check only. |

The guide completed at five viewport sizes. Sidebar and profile controls passed at ten viewport sizes after allowing extra time for the test browser to start under load. A separate visual test covered light and dark themes, reduced motion and keyboard paper navigation. All 24 Listening lesson players and the four practice recordings were exercised. The browser runs covered representative interactions, not every possible combination of actions or assistive technology.

## Public launch gates

1. **Hosting and operations.** Deploy one instance behind a correctly configured HTTPS proxy with persistent private storage. Run the release suite from a clean checkout. Monitor uptime, error rate, latency, disk usage and AI queue time. Set alert recipients and practise rollback. Verify encrypted off-host backups and restore in the target environment.
2. **Account and data protection.** Validate email ownership and password recovery with the real mail service. Add MFA for staff. Review retention, deletion, consent, audio processing and the treatment of minors with the responsible legal and security teams. Arrange an independent security review.
3. **Educational validity.** Have experienced IELTS teachers review the 20 papers, difficulty, answer variants, distractors and explanations. Compare writing and speaking assessments with double-marked samples before making band accuracy claims. The initial placement is short, and its productive skills use self-checks.
4. **Device testing.** Check Safari on iPhone, Android Chrome and desktop browsers with real microphones, headphones, keyboard-only use and screen readers. Confirm timer and playback behaviour after tab suspension or a broken connection.
5. **External services and capacity.** Test the actual AI provider with consented examples and realistic concurrency. Keep payments disabled until sandbox subscriptions, cancellation, refunds, webhook retries and reconciliation pass. If using local AI, budget for inference and queueing. The preview runs a single model worker.

## Highest-value additions

- **Adaptive reassessment.** Use recent full mock results and recurring mistakes to propose a revised study plan. Show learners which evidence moved a lesson and let them accept or decline changes.
- **Teacher moderation.** Add a second marking queue for uncertain results, with rubric evidence and score disagreement tracking.
- **Draft history.** Keep encrypted revisions with an explicit retention period, a side-by-side comparison and per-lesson recovery after a conflict.
- **Exam readiness check.** Test audio playback, microphone recording, latency and connectivity on the learner’s device before a timed paper starts.

See Deployment.md for setup and verification commands. The source archive excludes credentials, databases, model weights and third-party textbooks.
