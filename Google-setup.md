# Google sign-in, Contact and staff access

## Connect Google

1. Choose a project in [Google Cloud](https://console.cloud.google.com/auth/overview). In Google Auth Platform, complete Branding, Audience and Data Access. Use your real support address, homepage, verified domain, privacy notice and terms. Choose External for public learners. Add your own test accounts while in Testing.
2. In [Clients](https://console.cloud.google.com/auth/clients), create an OAuth client of type **Web application**. Register the exact authorised redirect URI, for example `https://learn.example.org/api/google/callback`. For local testing register `http://localhost:3000/api/google/callback` separately. Use the same hostname throughout sign-in.
3. Set the server environment variables below with your own values. Keep the secret out of chat, Vite variables, browser code and source control. For Docker Compose set DOMAIN to the bare hostname instead of APP_URL. Compose builds the HTTPS origin for you.

```dotenv
APP_URL=https://learn.example.org
GOOGLE_CLIENT_ID=your-web-client-id
GOOGLE_CLIENT_SECRET=your-web-client-secret
CONTACT_EMAIL=support@example.org
```

4. Restart the server with the environment loaded, or run `docker compose up -d --build` using the [deployment guide](Deploy.md). Choose **More → Sign in → Continue with Google**. A new verified Google identity creates a learner. Sign out and sign back in to check that the same progress returns. Complete Google's publishing and verification requirements before public use.
5. The button stays hidden until both credentials and the origin are set. Existing password accounts keep their original login. BandPilot refuses silent account merging and Google admin access. The Google callback uses a short-lived, single-use verification record held in memory. Keep the start and callback on the same running server. For multiple replicas, use sticky sessions or a shared expiring store. See [Google’s OpenID Connect guide](https://developers.google.com/identity/openid-connect/openid-connect).

## Enable the admin panel

1. Follow the staff security steps in [Deploy.md](Deploy.md). Set ADMIN_EMAIL to a dedicated lowercase email before registration. Generate a private ADMIN_INVITE and configure ADMIN_TOTP_SECRET and your authenticator. Use a unique password. Never distribute these values to learners.
2. Register that email through **Create account → Staff invitation**. Enter the invite and requested verification codes. After successful registration, remove the invitation from the environment and restart. Keep the same admin email and authenticator secret.
3. Sign in with email and password. Open **More → Admin panel** or visit `/app#Editor`. Accounts manages sessions and suspension, Content manages lessons, Reviews handles submissions and Inbox answers Contact messages. Guests and learners cannot grant themselves these permissions.
4. From a separate learner account, send a message under **More → Contact**. Reply in **Inbox**, then refresh Contact as the learner. Replies stay inside BandPilot. The optional public CONTACT_EMAIL link opens a mail app.

## Local verification

With Node 24, run `npm ci` and `npm run check`. To run the Playwright integration tests below use only a disposable server with an in-memory database, never production. The browser tests require Python Playwright and Chromium.

```sh
PORT=3977 DB_FILE=:memory: ADMIN_EMAIL=staff@example.org ADMIN_INVITE=testing-local-only node server.mjs
```

In a second terminal run the following commands.

```sh
export BANDPILOT_TEST_URL=http://127.0.0.1:3977
python tests/contact.py
python tests/tour.py
python tests/cross.py firefox
python tests/cross.py webkit
EDGE_PATH=/path/to/msedge python tests/cross.py edge
```

The automated Google test uses a simulated identity provider. Repeat sign-in on your actual domain and check Safari on a real iPhone, iPad and Mac before launch.

### Offer both email and Google signup

For the standalone Node deployment set `HOSTED_AUTH=email`, `APP_URL` to the HTTPS origin, `RESEND_API_KEY` and `MAIL_FROM` for email verification, plus `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET`. Register the exact redirect URI `APP_URL/api/google/callback` in Google Cloud, substituting your origin. Keep secrets in the hosting environment. Restart the server after configuration.

The public registration endpoint expects `name`, `email`, `password` and `confirmPassword`. Use at least 15 characters with four different words or three character categories. Reset uses the same password policy. Only the salted scrypt result is stored for password verification. Existing accounts keep their original scrypt settings until reset.

Roles are assigned on the server. Anonymous visitors are guests. Google users and normal email registrations are learners. The configured administrator requires a separate invitation and production MFA. The hosted Sites edition uses the platform's sign-in and owner identity. Use the Google option on the ChatGPT sign-in screen there.
