# BandPilot on Sites

Cloudflare Worker edition of BandPilot. Uses Sites sign-in and D1. The original Node release is at https://github.com/shazil-and/BandPilot. This edition reads audio and vocabulary from the pinned public repository via an allowlist. It does not forward visitor credentials to GitHub.

Build with Node 24 using npm ci, npm run build, node bundle.mjs and node smoke.mjs. Package .openai, dist/server and drizzle from the repository root. Use the Sites platform to apply the D1 migration. Identity headers must come only from Sites.

## Hosting settings

Run the build from this directory. Supply a local `.openai/hosting.json` with your Sites project ID and database binding, for example `{"project_id":"YOUR_PROJECT_ID","d1":"DB"}`. Configure `BP_ADMIN_EMAIL` for the verified owner and `BP_STORAGE_KEY` as a stable, secret base64-encoded 32-byte encryption key in the hosting environment. Keep the same storage key across deployments so saved credentials remain readable. Configure the tutor in the owner panel. Never commit keys, identity headers or database exports.
