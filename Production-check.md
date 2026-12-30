# BandPilot release check

**Ready for a private pilot. Public launch is pending live integration and operational checks.** You can test the complete local package before buying a domain.

## What changed

- Practice and exam drafts now save on navigation. A retry after a lost response succeeds only when the account, previous revision and saved content match. Another tab's edits still trigger a conflict. Wait for sync before closing the browser, especially on a slow connection. A forced shutdown can interrupt a network write.
- Signed-in learners resume timed exams using a server clock reference. This helps with device clock differences. The timer is intended for practice.
- Learners can inspect and end other sessions in Settings. Account deletion clears more identifying references. The sign-in and settings screens link to the new privacy and terms pages.

## Evidence

The full release suite passed on the draft-save build. After the session, clock and notice changes, targeted checks ran again on the updated build.

| Area | Result |
| --- | --- |
| Build and service | Production build and 34 Node tests passed. The production dependency audit reported zero known vulnerabilities at the time of testing. |
| Study workflows | Verified rapid navigation, submission, reload with a one-hour clock offset, retry after a lost response, competing saves and session revocation. |
| Layout | 414 layout checks had no flags. Automated accessibility checks covered 45 routes. Edge, Firefox and WebKit each passed 24 viewport and route checks. WebKit automation does not certify Safari on Apple hardware. |
| Content | 20 mock forms passed uniqueness checks. All 800 replay windows across 80 recordings contained audio. These checks cannot establish equivalence with official IELTS difficulty or grading. |
| Public pages | 109 pages passed metadata and link checks. Local HTTPS served readiness, app and notice pages, sitemap and partial audio requests correctly. |
| Persistence and access | Verified snapshot restore, schema upgrade, concurrent saves, secure sessions, staff MFA, invite restrictions and recovery with disposable accounts and test providers. |
| Local load | 120 successful requests with eight workers. Median 11 ms and 95th percentile 38 ms. Recheck on the chosen host before estimating capacity. |

To repeat the suite, follow [Deployment.md](Deployment.md) in a disposable checkout. Set QA_PORT=3967 if the regular preview uses port 3000. The browser tests require the other test ports to be free.

## Before opening registration

1. Follow [Free hosting](Free-hosting.md) for an invite-only pilot. Use a persistent database volume, HTTPS, separate production secrets and staff MFA. Keep search indexing disabled during the pilot.
2. Test Google sign-in on the actual origin with a learner and a staff account. Check allowed and unlisted accounts. If enabling email or AI, verify real delivery, account recovery, feedback quality, quotas and provider failure handling with test data.
3. Restore an encrypted off-host backup into a separate instance. Confirm learner progress and access restrictions, and test alerts for service downtime, disk space and failed backups.
4. Check microphone permission, playback and timed writing on real phones and Safari. Have an IELTS educator review mock difficulty and band estimates. Review the published notices against the enabled providers, data practices and local requirements.
