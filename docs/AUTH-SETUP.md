# Supabase Auth Setup — Nexus TAV V3

The V3 staging frontend uses email + password authentication through the existing Supabase project.

## Required dashboard configuration

Open the Supabase project `fxvbvyhxtprfxwgocnnn` and navigate to **Authentication → URL Configuration**.

Set:

- **Site URL**: `https://nexus-tav-v3.nexus-tav-online.workers.dev/`
- **Redirect URLs**: add `https://nexus-tav-v3.nexus-tav-online.workers.dev/**`

The active V3 gateway passes the current HTTPS origin as `emailRedirectTo` during sign-up and uses the same origin as `redirectTo` for password recovery. Supabase rejects an unlisted redirect and falls back to the configured **Site URL**; if that Site URL is still `http://localhost:3000`, confirmation emails can send a phone user to localhost and fail with `ERR_CONNECTION_REFUSED`.

For the current staging deployment, set **Site URL** to:

```text
https://nexus-tav-v3.nexus-tav-online.workers.dev/
```

Add this exact staging origin and its paths under **Redirect URLs**:

```text
https://nexus-tav-v3.nexus-tav-online.workers.dev/**
```

A production domain must be added separately after it is selected. Local development may be added as an additional redirect pattern, but must not remain the Site URL for the hosted app. Also inspect **Authentication → Email Templates → Confirm signup**: the confirmation link must use Supabase's generated confirmation URL (normally `{{ .ConfirmationURL }}`) rather than a hard-coded `localhost` or a direct link built from `{{ .SiteURL }}`. Do not replace the confirmation endpoint with a generic redirect link; preserve the Supabase verification URL and its token parameters.

When a student is signed in, the subject quiz in the legacy learning frame requests a server-issued attempt from the `verified-quiz` Edge Function. The returned questions do not include the answer key. The browser submits all selected options once; the server checks them against the protected database bank, returns the review, and awards XP through the database ledger. XP is awarded only once per subject per UTC day. Students may retake a quiz for practice and review, but repeated attempts on that subject do not add more XP. Local practice and local-mode quizzes do not award cloud XP.

The forgot-password flow is available on the login card. A student enters their email, requests a reset link, opens the email, and sets a new password on the returned Nexus TAV page. The app handles Supabase's `PASSWORD_RECOVERY` event and updates the password through `auth.updateUser()`. The redirect URL must remain allowlisted.

## Required outbound email configuration

The Auth API currently reports email/password sign-up enabled and email auto-confirm disabled. That means a new user must receive and open a confirmation email.

Supabase's built-in SMTP service is restricted to pre-authorized addresses that belong to the project's organization team. It is for development/testing, not public student registration. For students outside the team, configure a custom SMTP provider first.

In **Authentication → SMTP Settings**:
1. Enable custom SMTP.
2. Enter the provider's SMTP host, port, username, password and verified sender address.
3. Set a recognizable sender name such as `Nexus TAV`.
4. Save the settings and send a test confirmation to an address outside the Supabase organization team.
5. Keep email confirmation enabled; do not bypass verification just to avoid SMTP setup.

The SMTP password must stay only in Supabase's protected settings. Do not put it in GitHub, `public/config.js`, browser JavaScript, or this repository. The connected Supabase tools available in this session do not expose SMTP/Auth settings mutation, so these values need to be configured in the dashboard.

When a production domain is selected, add that exact HTTPS origin and its required redirect paths too. Do not remove staging until the production login flow has been tested.

## Test procedure

1. Open the staging URL in a private/incognito browser session.
2. Create an account using an email address you control.
3. Follow the confirmation email, then return to the staging URL.
4. Sign in with the same email and password.
5. Add a small note or open a lesson and wait for the sync status to show success.
6. Reload the page; verify the study data is restored.
7. Test password recovery: return to the login card, select **Lupa kata sandi?**, enter the account email, and request the link.
8. Open the email on the same or another device, follow its link, set a new password, and verify that the new password works on sign-in.
9. Sign out and sign in again.
10. On a second device/browser, sign in to the same account and confirm the same workspace appears.
11. Do not import/overwrite data until the source-selection preview and recovery download have been checked.

## Important limitations

- The forgot-password and new-password UI is implemented, but real signup confirmation, password login, and password recovery have not yet been accepted with a real user-controlled email account. SMTP delivery and redirect allowlisting remain external setup prerequisites.
- Profile photos and music files remain device-local.
- The active cloud bank now contains 52 newly authored questions across 13 subjects, stored only in Supabase; the prior V2-mirrored records are inactive for cloud mode. The new bank has not yet received teacher review against the official current modules. The original V2 bank remains visible for local mode only. Subjects without an active private bank cannot start a cloud quiz.
- Legacy achievements are recomputed from synced study statistics; there is not yet a separate server-issued achievement ledger.
- Cloud XP is awarded only by a server-validated quiz attempt, with at most one award per subject per UTC day and a 25-event total daily cap. The question bank is still small, and the full real-account attempt/submit flow has not yet been acceptance-tested.

## Credential handling

The browser config contains only the Supabase publishable key. Never place the Supabase `service_role` key or any secret key in `public/config.js`, HTML, JavaScript, or Git.
