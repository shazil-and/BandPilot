# BandPilot launch checklist

## Use the current public site

Open [BandPilot](https://bandpilot.shazi-tech-1764.chatgpt.site/app) and sign in with the ChatGPT account that owns the site. If Google is your ChatGPT sign-in method, select Continue with Google in that sign-in flow. Sites manages identities. Your own Google OAuth client is only used in the separate self-hosted release.

Open [Admin panel](https://bandpilot.shazi-tech-1764.chatgpt.site/app#Editor) and select **Groq AI**. Paste a dedicated free-plan key from [Groq](https://console.groq.com/keys), set a daily limit and select **Enable Groq for signed-in learners**. Save, then reload the app. The key is checked against the model list and encrypted for storage. It is never displayed again. Disconnecting it removes the saved copy. Revoke compromised or old keys at Groq as well.

Try one tutor answer, one essay and one speaking response with non-sensitive content. Speaking feedback uses a transcript and cannot assess pronunciation. One recording can result in two provider calls. App limits count actions and cannot guarantee provider cost or availability. Keep the account on Groq's free plan and monitor its quotas. The admin can pause AI by account. Use Content to publish extra lessons or quizzes and Inbox to answer learners.

## Move to your own host

A domain alone does not host a Node application. To keep the Sites edition, check custom-domain availability in Sites before changing DNS. For direct Google OAuth use the Node edition in this archive on a persistent Linux host. The two editions have separate identities, databases, admin enrollment and secrets. Changing DNS will not transfer accounts or data. Plan consent, account matching and a tested migration before moving real learners. Keep the original site available during transition. Settings offers individual progress exports, not automatic imports.

1. Point your chosen hostname at a server you control. Install Docker Engine, Compose v2, Python 3 and unzip. Allow public ports 80 and 443 only for the web gateway. Restrict SSH. Keep port 3000 private. Confirm disk and backup capacity.
2. In [Google Auth Platform](https://console.cloud.google.com/auth/overview), create a project, configure Branding and Audience, and add a test learner. Create a **Web application** OAuth client. Set the authorized redirect URI to `https://YOUR_HOSTNAME/api/google/callback`. Replace YOUR_HOSTNAME. Do not add a trailing slash. Use a separate email for the staff administrator.
3. Transfer the ZIP to your server. From a private terminal, run the commands below. Only enter the secrets at the local prompts. The setup creates a private .env and never overwrites an existing file. Do not commit or share this file.

```bash
unzip BandPilot-Launch.zip
cd bandpilot
bash free-host.sh setup
bash free-host.sh up
```

4. Supply the hostname, Google credentials, tester email list, separate Groq key and administrator email. Save the staff invitation in a password manager. Add the generated setup key to an authenticator using time-based codes with six digits and 30-second periods. The terminal displays these enrollment values once. Do not record or share the terminal.
5. On the new site choose **Create account** then **Staff access**. Enter your staff email, a strong password, the invitation and a fresh authenticator code. Verify access to the admin panel. On the server run `bash free-host.sh lock-staff` to disable enrollment. Verify that you can still sign in with a new code.
6. Run `bash free-host.sh verify`. Test real Google consent and cancellation, denied access for unlisted learners, MFA, one real request of each AI type and the microphone on mobile. Confirm progress survives a restart. Run `bash free-host.sh backup` and follow [Deploy.md](Deploy.md) for encrypted off-site copies and a restore drill. Set up uptime, disk and failed-backup alerts.
7. Before opening registration, finish Google publishing requirements, review privacy and retention, and confirm API quotas. Remove PILOT_EMAILS only when ready to admit every verified Google learner. Keep HOSTED_AUTH=google. Set SEARCH_INDEX=1 only when ready for search indexing. Apply changes with `bash free-host.sh up`. Recheck the public URL in a signed-out window. Restore the tester list and run the same command if registration must be restricted again.

The ZIP contains the standalone Node edition. It does not contain learner data, deployment credentials or a copy of the live D1 database.
