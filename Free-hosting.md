# Run BandPilot before buying a domain

The recommended first deployment uses a single Oracle Always Free VM, an available DuckDNS hostname, Caddy HTTPS and Google learner sign-in. BandPilot keeps SQLite and local backups on a persistent Docker volume. Start with your own Google account as the only invited learner. Billing, indexing, mail, hosted AI and staff access are off by default in the guided setup.

**What is private?** The tester list restricts accounts, synced progress and authenticated services. Anyone who knows the hostname can still read public pages and use guest exercises. For a private rehearsal restrict incoming HTTPS to testers at the network layer while keeping certificate validation available, or use an access gateway configured by your operator. Never put sensitive content in public lessons.

## 1. Choose an eligible free server

- Read [Oracle's current Always Free limits](https://docs.oracle.com/en-us/iaas/Content/FreeTier/freetier_topic-Always_Free_Resources.htm) and [account terms](https://www.oracle.com/cloud/free/). Signup may require card verification. Use a free account, stay within the ongoing allowance and avoid resources covered only by trial credits.
- In your home region create **one** Ubuntu LTS VM using an Always Free eligible Ampere A1 shape. Start with **1 OCPU, 6 GB RAM and a 50 GB boot volume** if the console marks the selection free. Include any existing resources when checking quotas. Check the public IP, disk, backups and bandwidth charges before confirming. Stop if the estimated ongoing cost is nonzero or unclear. Do not upgrade to paid to get capacity.
- Choose an SSH public key you control and keep its private key on your own computer. Use a public subnet with an internet gateway. Permit incoming TCP 80 and 443 at the cloud firewall and host firewall, and restrict SSH to your IP. Leave 3000 closed. Some Ubuntu images have additional host firewall rules. Preserve SSH and provider management rules.
- Capacity can run out. Try another availability domain in the home region or wait. Oracle can reclaim idle compute. Free hosting has no guaranteed uptime. A separate backup is essential. [Render free web services](https://render.com/docs/free) lose local filesystem changes and cannot attach a persistent disk, so do not upload this SQLite deployment there.

## 2. Set up the free hostname and Google

1. At [DuckDNS](https://www.duckdns.org/) choose an available name, for example **yourchosenname.duckdns.org**, and point it to the VM's public IPv4 address. Use your actual hostname below. Keep it updated if the address changes. Never share the DuckDNS token. Check the address with nslookup from your computer.
2. In [Google Auth Platform](https://console.cloud.google.com/auth/overview), create a project, complete Branding, choose External and select Testing. Add your Google email under Test users. Use just openid, email and profile. Keep the app in testing during the pilot.
3. Create a **Web application** OAuth client. Register the exact redirect URI below with your hostname. There is no trailing slash. The setup command prints the URI again. Keep the Google client ID and secret available privately.

```text
https://yourchosenname.duckdns.org/api/google/callback
```

Google and certificate issuers apply their own hostname and verification rules. Confirm acceptance of your specific free hostname before inviting others. If it is rejected, use a supported hostname you control. Do not bypass Google's verification. See [Google's web application requirements](https://developers.google.com/identity/protocols/oauth2/web-server#uri-validation).

## 3. Transfer the reviewed source

On your own computer, replace the key path and server address in both commands. The Ubuntu VM user is typically ubuntu.

```bash
scp -i /path/to/private-key BandPilot-Launch.zip ubuntu@YOUR_SERVER_IP:~/
ssh -i /path/to/private-key ubuntu@YOUR_SERVER_IP
```

On the server install [Docker Engine and the Compose v2 plugin](https://docs.docker.com/engine/install/ubuntu/) from the official repository. Use a trusted Docker administrator account. Docker access grants broad privileges. Install Python 3 and unzip if missing. Use a fresh directory for this first deployment.

```bash
sudo apt-get update
sudo apt-get install -y unzip python3
docker compose version
docker info >/dev/null
mkdir -p ~/bandpilot-release
cd ~/bandpilot-release
unzip ~/BandPilot-Launch.zip
cd bandpilot
bash free-host.sh setup
```

For optional administrator setup and invitation locking see [Launch checklist](Launch-checklist.md). Enter the hostname, Google client ID and secret and your learner Gmail address. Press Enter at the optional Groq prompt for a deployment without an AI account. Secret input stays hidden. The wizard creates a private .env and refuses to overwrite it. If settings need correcting, edit .env with nano and rerun **bash free-host.sh check**. Avoid printing the file or resolved Compose configuration to shared logs. The manual template is free-host.env.example.

## 4. Launch and verify

```bash
bash free-host.sh up
```

The command validates the resolved configuration, builds the app, runs the Node test suite in Docker, starts the services and checks public HTTPS. If certificate issuance is still in progress, check DNS and ports, then run **bash free-host.sh verify** again. If the host cannot reach its own public IP, test from another network as well. See [troubleshooting](Deploy.md#troubleshooting-the-first-launch).

1. Open https://YOUR_HOSTNAME/app in a private window. Continue with Google using your invited email. Complete placement, finish one lesson and answer a listening question.
2. Run **docker compose restart app**, wait for readiness and sign back in. Check that the lesson and placement are saved. Confirm microphone access on real phones. This verifies persistent storage and live OAuth on your host.
3. To invite additional learners add them to Google Test users and PILOT_EMAILS in .env as a comma-separated list. Run **bash free-host.sh check** followed by **docker compose up -d --wait**. Removing an email from a nonempty list revokes its session on restart. **An empty list permits any Google account accepted by the OAuth client.**
4. Optional hosted AI uses a [Groq free plan key](https://console.groq.com/keys) in GROQ_API_KEY. Stay on a free plan and monitor quotas. After any change reapply Compose and run verification. Without a key, lessons, mock tests, self-ratings and progress work. Hosted tutoring and automated writing or speaking feedback are unavailable. Groq transcription cannot independently assess pronunciation.
5. For staff, use a different email, a long one-time invitation and an authenticator key as in [Deploy.md](Deploy.md#4-add-your-values-privately). Select Create account then Staff access. Staff enroll with invitation, password and authenticator. Remove ADMIN_INVITE after enrollment and reapply the configuration. Staff have no email recovery in Google-only mode. Securely retain your credentials.
6. Run **bash free-host.sh backup**. Schedule nightly snapshots and [encrypted off-site exports](Deploy.md#optional-encrypted-export-on-linux). Test restoration before using real learner data. Avoid paid backup destinations if you want a zero-cost pilot. Never run docker compose down -v on this deployment.

## 5. When you buy a domain

Keep the same server, Compose project, Google OAuth client and students volume. Make a verified backup first. Point DNS to the server and add the new Google redirect URI before changing DOMAIN. Verify the new sender domain in [Resend](https://resend.com/domains). The [resend.dev test sender](https://resend.com/docs/knowledge-base/403-error-resend-dev-domain) cannot deliver verification mail to arbitrary learners.

Only if you want password sign-in as well, change HOSTED_AUTH to email, clear PILOT_EMAILS and add RESEND_API_KEY and MAIL_FROM. Keep Google credentials. Review the staff and signup settings, then run **bash free-host.sh up**. Changing the hostname requires a new browser session. Google users retain their server records with the same Google identity. Guest progress in browser storage stays on the old origin. Existing Google accounts should continue using Google. Test email signup and recovery before opening enrollment. Keep SEARCH_INDEX=0 until ready.

## Evidence and remaining checks

Configuration tests, SQLite restart and upgrade checks, staff MFA, tester removal, Google redirect fixtures, mobile and desktop dialogs, and a local Caddy TLS rehearsal passed. The rehearsal used a temporary Docker network on the workspace architecture. Oracle provisioning, an ARM build on your VM, public DNS, real Google consent, a public certificate, provider quotas and real device testing remain outstanding. See [Review.md](Review.md) for the additional public launch checks.
