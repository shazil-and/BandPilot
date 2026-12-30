# BandPilot release candidate
See [the latest review](Review.md) for subsequent fixes and deployment checks.


**Local release checks passed. Public launch still requires operator verification.** The preview uses a local model. Hosted services and real learner data should stay separate from the preview.

## What changed

- A dashboard review queue groups overdue words, lesson recall and grammar practice with missed questions. Successful grammar reviews return after 1, 3, 7, 14 and 30 days. A miss schedules another try today.
- After answering a lesson question, choose **Ask about this lesson**. Check or edit the question and send it when ready. The tutor receives the lesson topic and tip. With no AI connection, the lesson guide can still display the tip.
- Writing practice offers local length, paragraph and repetition checks. Assessed tasks show the four criterion scores when available. Groq transcript feedback can show approximate words per minute, including pauses. A transcript alone cannot establish pronunciation or a speaking band.
- Full mocks require four assessed modules for an overall estimate. A missing score stays pending. Self-ratings are identified separately.
- In **Admin panel → Content**, unpublish a lesson to change it. Open **Edit draft & history** to save an edit or restore an earlier version. Recheck the draft before publishing. The database stores 30 previous versions per item and rejects stale edits. Quiz drafts support history and restore. The text editor is limited to articles.
- The platform status card shows API requests, server errors and average response time since restart. These counters include streaming requests. They reset on restart and hold no message contents or user identifiers.
- Docker checks /readyz for the built app, audio directory, core database columns and at least 64 MiB of free database storage. /healthz remains available for liveness. Neither endpoint checks third-party accounts.

- The optional [encrypted backup export](Deploy.md#optional-encrypted-export-on-linux) keeps the decryption key off the server. Recovery creates a separate database with sessions and outstanding reset and verification codes cleared.

## Evidence from this workspace

| Area | Result |
| --- | --- |
| Build and Node tests | 34 passed. The production dependency audit reported zero known vulnerabilities at test time. |
| Layout | 650 Chromium checks across five widths from 320 to 1366 pixels, including 96 lessons. No flagged overflow or clipping. |
| Other engines | 81 checks across Edge, Firefox and WebKit at 320, 768 and 1366 pixels. Browser viewports simulate device widths. |
| Accessibility | Automated axe and layout suite passed on 45 routes after the search button fix. This covers the tested states only. |
| Workflows | Tour, header, search, study plan, tutor handoff, lesson persistence, grammar, calculator, listening, full mock, admin restore, support inbox and profile flows passed in selected suites. |
| AI and sign-in | Provider fixtures exercised tutor, writing and speaking. Google redirect and cancellation used a dummy client. |
| Audio | Decoded all 80 mock recordings and checked 800 replay windows for signal and duration. |
| Search | 107 public pages checked for metadata, internal links, structured data and index controls. |
| Reliability | Isolated SQLite restore, concurrent saves, restart, session and rate-limit checks passed. A local sample of 120 requests with eight workers had a median of 10 ms and a 95th percentile of 58 ms. This excludes external AI. |
| Encrypted recovery | Successfully exported a snapshot from an isolated Docker Compose service and recovered it to a separate database. Tests also covered truncated archives, failed source reads and clearing credentials from restored copies. |
| Container | The release image started read-only with all Linux capabilities dropped. /app, /api/me, /healthz and /readyz returned 200. |

The GitHub Actions workflow is included for future pushes. The checks above were run locally in groups. The hosted workflow and the entire legacy release shell script have not been run end to end.

## Public launch checklist

1. Follow [Deploy BandPilot](Deploy.md) on the target host. Use a real domain, a private persistent volume, HTTPS and a single application instance for SQLite. Take a verified snapshot before changing an existing installation. Keep the matching previous app version and pre-migration database together for rollback.
2. Store GROQ_API_KEY and RESEND_API_KEY on the host only. Set MAIL_FROM to a verified sender. Configure ADMIN_EMAIL, a private ADMIN_INVITE and ADMIN_TOTP_SECRET. Set both Google OAuth credentials and register the callback if enabling [Google sign-in](Google-setup.md). Leave billing off until separately validated.
3. Run verify.sh against the live host. Verify actual signup, delivery, recovery, Google consent, staff MFA, tutor latency, writing feedback and microphone upload using test accounts. Check provider quotas, retention, costs and failure behavior. Do not send real student work during verification.
4. Enable external alerts for readiness, storage, API errors and snapshot age. Schedule nightly.sh, copy backups to encrypted storage outside the server and demonstrate a restore into a separate instance. The included local snapshots alone cannot protect against host loss.
5. Complete privacy, retention, rights and accessibility reviews. Test on physical phones and native Safari with a microphone and screen reader. Validate expected concurrency on the target host. Check the public pages before enabling SEARCH_INDEX.
6. Have qualified IELTS teachers independently review the mock difficulty, recordings, explanations and estimated bands. These are original practice materials. The automated checks cannot establish official score equivalence or a guaranteed learner result.
