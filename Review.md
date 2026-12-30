# BandPilot code review and deployment decision

**Ready for a private staging deployment. Public launch remains unverified.** No public domain, live mail or AI credentials, hosting account or OAuth client were configured for this review. The workspace preview and the staging tests use separate databases.

## Findings and corrections

| Priority | Finding | Change and evidence |
| --- | --- | --- |
| High | Password recovery allowed an unintended password sign-in path for a Google-managed identity. | Password sign-in, reset issuance and redemption now consistently respect the original provider. The integration test checks an existing reset link as well as a new request. |
| High | The HTTPS gateway returned 502 while the backend returned 200 when Docker inherited a forward proxy. | Both gateway proxy exclusion variables now include the app service. The local TLS rerun returned 200 on seven paths and 206 for an audio range. A deployment check now guards this setting. |
| High | A reset could remove a token before the password update and session revocation completed. | The changes now commit together. Delivery failures remove the matching unusable token. Tests verified single use and invalidation of two independent sessions. |
| Medium | Recovery could retain a previous form state, submit twice, show a raw parsing error or leave a learner without a clear next step. | Added an in-flight button state, separate form states, plain-language errors and a sign-in confirmation. A mobile test covers a simulated service outage, retry and successful reset. |
| Medium | The release instructions referenced an older ZIP and lacked a preflight check. | The updated [deployment guide](Deploy.md) and preflight script check the resolved configuration without printing secrets. Bad domains, incomplete Google and staff settings, weak file permissions, missing proxy exclusions and invalid key formats were exercised. |
| Low | Results used plural nouns for a single recording, paragraph or word. A completed overall score still showed an instruction to finish. | Corrected result text and reran the full mock and assessment browser scenarios. |
| Test reliability | Two older checks read the page before rendering or expected a local profile on first visit. | The corrected tests wait for the dashboard and explicitly initialize their fixture. Both passed on rerun. |

## Scope and results

- The final production build and 34 Node tests passed. Separate checks covered production headers, caching, rate limiting, authentication, restart, database recovery, concurrent updates, encrypted archive recovery and simulated mail. The production dependency audit reported zero known vulnerabilities at test time.
- The release script ran in an isolated source copy with an in-memory database, a separate port and continued execution after individual browser failures. All 26 browser suites in the loop passed initially or on targeted rerun. The separate contact workflow and new recovery screen test also passed. This was a grouped run with reruns. The hosted GitHub workflow has not run.
- Chromium checked 414 layouts in this pass. Automated accessibility and layout checks passed on 45 routes. Edge, Firefox and WebKit each checked 17 routes at three viewport sizes, including password recovery. These results cover sampled states and emulated widths. Physical iOS, native Safari and physical Android microphones remain unverified.
- The media checks decoded 80 mock recordings and found audio in 800 replay windows. Content integrity tests cover 20 mock forms and 96 lessons. They cannot establish IELTS score equivalence or certify human voice quality.
- Public page checks covered 107 pages, including canonical URLs, structured data, titles, internal links and index controls. Search ranking is outside the scope of these tests.
- A local load sample of 120 requests with eight workers showed a 7 ms median and 33 ms 95th percentile. This excludes external providers and internet latency. It is not a production capacity estimate.
- The HTTPS rehearsal used an isolated Docker network, the existing candidate runtime image with the updated server and browser build loaded into temporary storage, Caddy, a local certificate authority, and placeholder provider values. The production host still needs its own clean image build, public DNS and a trusted public certificate.

## Launch gates

1. Use the [Ubuntu and Docker deployment guide](Deploy.md). Keep SEARCH_INDEX=0 while testing. Keeping a site out of search results does not restrict access. Restrict staging to authorized testers at the host or network level.
2. Run sh preflight.sh, deploy on one persistent host, then run sh verify.sh. Test real mail delivery, password reset, Google consent if enabled, staff MFA, hosted tutoring, writing and speaking with test accounts.
3. Verify a learner can resume progress after a restart. Test microphone access on physical devices. Monitor errors, free space, AI quotas and email delivery. Schedule encrypted off-site backups and rehearse recovery.
4. Complete independent security, accessibility, privacy and teacher review before opening public enrollment. Keep billing disabled unless separately tested. Automated checks cannot guarantee defect-free operation.
