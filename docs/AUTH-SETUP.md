# Supabase Auth Setup — Nexus TAV V3

The V3 staging frontend uses email + password authentication through the existing Supabase project.

## Required dashboard configuration

Open the Supabase project `fxvbvyhxtprfxwgocnnn` and navigate to **Authentication → URL Configuration**.

Set:

- **Site URL**: `https://nexus-tav-v3.nexus-tav-online.workers.dev/`
- **Redirect URLs**: add `https://nexus-tav-v3.nexus-tav-online.workers.dev/**`

The app passes the current origin as `emailRedirectTo` during sign-up. The redirect allowlist must include the staging origin before email confirmation links can reliably return to Nexus TAV.

When a production domain is selected, add that exact HTTPS origin and its required redirect paths too. Do not remove staging until the production login flow has been tested.

## Test procedure

1. Open the staging URL in a private/incognito browser session.
2. Create an account using an email address you control.
3. Follow the confirmation email, then return to the staging URL.
4. Sign in with the same email and password.
5. Add a small note or open a lesson and wait for the sync status to show success.
6. Reload the page; verify the study data is restored.
7. Sign out and sign in again.
8. On a second device/browser, sign in to the same account and confirm the same workspace appears.
9. Do not import/overwrite data until the source-selection preview and recovery download have been checked.

## Important limitations

- Real signup confirmation, password login and password reset have not yet been accepted with a real user-controlled email account.
- The current release does not include a forgot-password UI.
- Profile photos and music files remain device-local.
- Legacy achievements are recomputed from synced study statistics; there is not yet a separate server-issued achievement ledger.
- The XP bridge is capped and idempotent but still trusts event types coming from the V2 browser. It is not anti-cheat.

## Credential handling

The browser config contains only the Supabase publishable key. Never place the Supabase `service_role` key or any secret key in `public/config.js`, HTML, JavaScript, or Git.
