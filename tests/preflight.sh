#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
umask 077
temp=$(mktemp -d /tmp/bandpilot-config.XXXXXXXX)
trap 'rm -rf -- "$temp"' EXIT
cp preflight.sh compose.yaml Caddyfile "$temp"
cd "$temp"
unset HOSTED_AUTH PILOT_EMAILS DOMAIN GROQ_API_KEY RESEND_API_KEY MAIL_FROM SEARCH_INDEX ADMIN_EMAIL ADMIN_INVITE ADMIN_TOTP_SECRET GOOGLE_CLIENT_ID GOOGLE_CLIENT_SECRET CONTACT_EMAIL COMPOSE_FILE
cat >.env <<'ENV'
DOMAIN=learn.bandpilot.dev
MAIL_FROM=hello@updates.bandpilot.dev
GROQ_API_KEY=gsk_dummy_value_for_testing
RESEND_API_KEY=re_dummy_value_for_testing
ENV
sh preflight.sh
reject() {
 if "$@" >out 2>&1;then echo "Invalid configuration accepted";exit 1;fi
 if grep -q dummy_value out;then echo "Test secrets printed";exit 1;fi
}
reject env DOMAIN=study.example.org sh preflight.sh
reject env ADMIN_EMAIL=staff@bandpilot.dev sh preflight.sh
reject env GOOGLE_CLIENT_ID=standalone sh preflight.sh
reject env RESEND_API_KEY=bad sh preflight.sh
reject env HOSTED_AUTH=google sh preflight.sh
reject env HOSTED_AUTH=invalid sh preflight.sh
google=(env HOSTED_AUTH=google GOOGLE_CLIENT_ID=fixture.apps.googleusercontent.com GOOGLE_CLIENT_SECRET=dummy_value MAIL_FROM= RESEND_API_KEY= GROQ_API_KEY=)
"${google[@]}" PILOT_EMAILS=learner@bandpilot.dev sh preflight.sh
reject "${google[@]}" PILOT_EMAILS=bad sh preflight.sh
reject "${google[@]}" GOOGLE_CLIENT_SECRET= sh preflight.sh
sed -i 's/app,localhost/localhost/g' compose.yaml
reject sh preflight.sh
cp "$OLDPWD/compose.yaml" .
chmod 644 .env
reject sh preflight.sh
echo 'Invalid domains, incomplete providers, file permissions and staff configuration rejected.'
