# Deploy BandPilot with Groq and Resend
For a free pilot without a purchased domain use [Free hosting](Free-hosting.md). This guide covers the later email-enabled setup.


This recipe uses one Ubuntu server, Docker Compose, Caddy and a persistent SQLite volume. It keeps payment processing off and requires a verified email for new accounts. The Groq and Resend free tiers have usage limits. A server and domain can cost money.

## 1. Make a free Groq key

1. Sign in to [Groq Console](https://console.groq.com/keys) and select your free organization. Review the [limits](https://console.groq.com/docs/rate-limits) for your project. Stay on the free plan if you want to avoid charges.
2. Click **Create API Key**, name it **BandPilot production**, and create it. Copy the key once into a password manager. You will use it as GROQ_API_KEY.
3. The tutor and writing review use openai/gpt-oss-20b. Speaking uses whisper-large-v3-turbo followed by language feedback. A transcript cannot support pronunciation scoring. Model availability and limits may change. The app has per-learner limits, and the provider's limit is shared across your whole site. An OpenAI key is unnecessary.
4. Check the [Groq quickstart](https://console.groq.com/docs/quickstart) and review provider privacy terms before sending student work.

## 2. Verify a sending domain and create a Resend key

1. Sign up at [Resend](https://resend.com). Its [free plan](https://resend.com/pricing) listed 3,000 emails per month and 100 per day when checked. Confirm the current allowance in your account. Signup codes and password resets both count.
2. Open [Domains](https://resend.com/domains) and choose **Add Domain**. If your domain is example.com, use a sending subdomain such as **updates.example.com**. Substitute a domain you own everywhere below. The learning site can use **study.example.com**.
3. At the DNS provider for your domain, add each sending record exactly as Resend displays it. These typically include DKIM TXT and an SPF TXT and MX record for the sending subdomain. Copy priority values too. Some providers append the domain automatically. Check the final full name. Keep existing mailbox MX records unchanged. Receiving email in Resend is unnecessary.
4. Return to Resend and select **Verify DNS Records**. Wait for the sending domain to show Verified. See [domain verification](https://resend.com/docs/dashboard/domains/introduction). A shared testing sender is unsuitable for sending to arbitrary learners.
5. Open [API Keys](https://resend.com/api-keys), select **Create API Key**, name it **BandPilot mail**, choose **Sending access** and restrict it to the verified sending domain. Copy it into your password manager as RESEND_API_KEY.
6. Choose a sender on that exact domain, such as **hello@updates.example.com**, for MAIL_FROM. Arrange a monitored contact address for customer support.

Keep keys on the server. Never include them in a chat, browser code, screenshots, public Git repositories or VITE_ variables. Revoke any exposed key and create a replacement.

## 3. Prepare a host and DNS

1. Use a fresh Ubuntu LTS server with a public IP, persistent disk, SSH key access and regular security updates. For a small pilot start with two CPUs and 4 GB memory, then measure. Follow the [Docker Engine for Ubuntu guide](https://docs.docker.com/engine/install/ubuntu/) including the Compose plugin. The commands below assume a trusted administrator shell with Docker permissions.
2. Add an A record for **study** pointing to the server's IPv4 address. Only publish an AAAA record if IPv6 works. Use DNS-only mode, without another proxy. Allow incoming TCP 80 and 443, limit SSH to trusted addresses and leave port 3000 closed. The included Caddy gateway handles HTTPS. It is the only proxy trusted by the application.
3. Transfer the downloaded ZIP to your server. One option from your computer is the command below, after replacing the user and IP.

```sh
scp BandPilot-Production.zip admin@YOUR_SERVER_IP:~/
```

4. On the server install unzip and Python 3 if needed. Use a new directory for the first installation.

```sh
mkdir -p ~/bandpilot-release
cd ~/bandpilot-release
unzip ~/BandPilot-Production.zip
cd bandpilot
docker compose version
umask 077
cp -n .env.deploy.example .env
chmod 600 .env
nano .env
```

## 4. Add your values privately

Replace the placeholders in .env in your editor. In nano save using Ctrl+O, Enter, then Ctrl+X. Use the bare hostname without a scheme or slash.

```ini
DOMAIN=study.example.com
GROQ_API_KEY=replace_with_your_groq_key
RESEND_API_KEY=replace_with_your_resend_key
MAIL_FROM=hello@updates.example.com
SEARCH_INDEX=0
ADMIN_EMAIL=
ADMIN_INVITE=
ADMIN_TOTP_SECRET=
```

Compose sets APP_URL, the production mode, database path, proxy count, hosted AI mode and email verification. Only the app container receives provider secrets. The gateway gets the hostname. Use **docker compose config -q** for validation. Printing the full configuration can reveal secrets.

**Staff setup** is optional. To enable teacher reviews, reserve a fresh staff email before opening registration. Generate two independent secrets in a private terminal on the server.

```sh
openssl rand -hex 32
openssl rand 20 | base32 | tr -d '=\n' && echo
```

Use the first value for ADMIN_INVITE and the second for ADMIN_TOTP_SECRET. Save the second as a manual time-based key in an authenticator app using SHA-1, six digits and 30 seconds. Store a recovery copy privately. Enter those values and ADMIN_EMAIL in .env. Never use a learner's existing account for staff.

## 5. Start and check the site

Run these commands from the extracted bandpilot directory. The preflight script reads the effective Docker Compose configuration locally and reports problems without displaying secrets. It checks production flags, persistent storage, domain format, key formats and permissions. Complete the live checks below to confirm that the credentials work. Do not publish the output of an unredacted docker compose config command.

```sh
sh preflight.sh && docker compose up -d --build --wait && sh verify.sh
docker compose ps
```

The first build installs dependencies and runs the Node tests. Allow time for DNS and the first TLS certificate. The verification script checks the HTTPS site, session settings, indexing controls, sitemap and Groq model listing. It does not send mail, use real learner content or call a paid completion endpoint. If it fails, review **docker compose logs --tail=60 gateway app** privately. A Groq 401 indicates a key problem. A 429 means a quota or rate limit was reached. Confirm DNS and firewall settings if HTTPS fails.

1. Visit https://study.example.com/app. Create an account with an inbox you control. Leave the email code blank on the first attempt. Enter the emailed code within ten minutes and submit again. Exercise password recovery too. Check the Resend dashboard for delivery status.
2. For a staff account, supply the invitation under Staff invitation. Use a fresh authenticator code when submitting with the email code. Check access to the Admin panel. Clear only ADMIN_INVITE in .env after enrolment. Run **docker compose up -d --wait** to apply the change. Keep the staff email and authenticator secret.
3. Try a new tutor question, a practice essay and a consented voice sample. Confirm the response streams and review the transcript. Test on actual Android and iOS devices with microphone access both allowed and denied.
4. Check the student account after **docker compose restart app**. Verify that lessons and saved work remain. Use **docker compose up -d --wait** after changing any .env value. Restart alone does not reload the environment.

## 6. Schedule backups and monitor

Run a snapshot once from the bandpilot directory. The script checks SQLite integrity and retains up to 14 recent snapshots on the persistent volume. It only rotates matching snapshot directories containing a single database.

```sh
sh nightly.sh
pwd
crontab -e
```

Add the line below to the Docker administrator's crontab. Replace the path with the exact output from pwd. Confirm cron is installed and running.

```cron
15 2 * * * /bin/sh /home/admin/bandpilot-release/bandpilot/nightly.sh >> /home/admin/bandpilot-backup.log 2>&1
```

Local snapshots share the database disk. Schedule encrypted off-site copies with your storage provider and test restoring a snapshot into an isolated volume. See [Deployment](Deployment.md) for restore instructions. Protect all copies as private student records. Never run **docker compose down -v** on the live project because that deletes volumes. Keep a tested backup and previous release before upgrades.

Monitor /healthz and /readyz over HTTPS and alert on downtime, failed backups, disk space, failed mail and AI quotas. Verify your privacy, retention, data deletion, legal and student consent obligations. Arrange independent security, accessibility and IELTS teaching reviews. Keep a single app instance while using SQLite.

### Optional encrypted export on Linux

The nightly job can also create an encrypted archive outside the application. Use GnuPG on the host and keep the private key on a separate recovery machine. Test with disposable data first. A lost private key makes the archives unrecoverable.

1. Export the recovery key's public certificate on the recovery machine. Import only the public certificate on the server under the same account that runs cron. Verify its full fingerprint independently. The script uses that exact fingerprint as the trusted recipient.
2. Create a dedicated directory outside the source tree. Set the two environment variables in the scheduler as well as during the manual check. The scheduler needs access to the same GnuPG public keyring and Docker socket. These variables belong to the host job.

```bash
install -d -m 700 "$HOME/bandpilot-archives"
export BACKUP_DIRECTORY="$HOME/bandpilot-archives"
export BACKUP_RECIPIENT="REPLACE_WITH_FULL_VERIFIED_FINGERPRINT"
sh nightly.sh
```

3. Copy completed files ending in .sqlite.gpg to private off-site storage with independent retention and access controls. Alert on job failures, missing objects, storage usage and overdue restore drills. Local encrypted exports are retained until the operator removes them. The 14-copy rotation applies only to snapshots on the Docker volume.
4. Restore a trusted copy on an isolated Linux recovery machine with the private key, GnuPG, Bash and Node 24. Confirm the archive's origin using your protected storage records. Recipient encryption alone does not establish who uploaded a file.

```bash
install -d -m 700 "$HOME/bandpilot-recovery"
export BACKUP_DIRECTORY="$HOME/bandpilot-recovery"
bash archive.sh restore /absolute/path/to/copy.sqlite.gpg
```

The command creates a fresh directory and prints the database path after SQLite integrity and foreign key checks. It clears sessions, password reset links and email verification codes from the recovered copy. Verify data and admin access in isolation. Reconcile recent account removals, suspensions and password changes before any cutover. Keep the production database separate throughout the rehearsal.

## 7. Enable indexing after acceptance

SEARCH_INDEX=0 discourages indexing. It does not make the site private. Use host-level access restrictions for private staging. Once ready, change SEARCH_INDEX to 1 and run **docker compose up -d --wait** followed by **sh verify.sh**. Add your domain to [Google Search Console](https://search.google.com/search-console/about), verify the supplied DNS TXT record and submit https://study.example.com/sitemap.xml. Inspect the homepage, /ielts and a sample lesson. No Google API key is necessary. Search ranking is never guaranteed.

## Troubleshooting the first launch

| Symptom | What to check |
| --- | --- |
| Missing .env or permission error | Use the extracted bandpilot directory and run chmod 600 .env as its owner. |
| Gateway returns 502 | Check docker compose ps and the app readiness check. Keep app in both NO_PROXY and no_proxy on the gateway. Use the Compose service name app for upstream traffic. |
| Certificate pending | Check public A and AAAA records, inbound TCP 80 and 443 and the Caddy logs. Retry sh verify.sh once the certificate is issued. |
| No signup code | Verify the exact sending domain and sender in Resend and inspect delivery logs. Keep email verification enabled. |
| Google callback rejected | Register https://YOUR_DOMAIN/api/google/callback exactly and set both OAuth values on the host. |
| Database not ready | Check free space, volume ownership and /data persistence. Preserve the existing volume when troubleshooting. |

Before updating an existing installation, take a verified backup and rehearse recovery. Keep the previous release, its configuration and the matching database snapshot together. Rebuild using docker compose up -d --build --wait after source changes. Reapply environment changes with docker compose up -d --wait. Recheck sh verify.sh and test sign-in, saved progress and an audio question after each change.
