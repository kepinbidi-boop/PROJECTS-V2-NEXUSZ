# Otaku Archive — service configuration

## 1. Email registration

The Supabase built-in mailer is a development-only sender. It currently has a project-wide limit of 2 emails per hour and only sends to team-authorized addresses.

For general registrations:
1. Choose a transactional email service that supports SMTP (for example Resend, Postmark, Brevo, SendGrid, or AWS SES).
2. Verify the sender domain and configure SPF/DKIM records with that provider.
3. In the Supabase project, open **Authentication → Emails → SMTP Settings** and enter the SMTP host, port, username, password, and sender address.
4. Keep email confirmation enabled.
5. After SMTP works, run one signup test with an email address you control.

Supabase's current guide: https://supabase.com/docs/guides/auth/auth-smtp

## 2. AI assistant

The authenticated `archive-assistant` Edge Function is deployed with JWT verification enabled. It uses the OpenAI Responses API and defaults to `gpt-6-luna`.

In the Supabase project:
1. Open **Edge Functions → Secrets**.
2. Add `OPENAI_API_KEY` with an API key created for your OpenAI Platform project.
3. Optionally add `OPENAI_MODEL` with `gpt-6-luna`.
4. The function reads secrets at runtime; it does not require redeployment after secret changes.

Never put an OpenAI API key in the browser, HTML, GitHub, or a public environment variable. API usage is billed separately from a ChatGPT subscription.

The function currently applies these guardrails:
- Requires a valid signed-in Supabase user.
- Reads only the caller's own library under RLS.
- Sends up to 30 recent titles plus status, score, progress, and the last 12 chat turns.
- Does not send diary entries or review bodies as assistant context.
- Allows 20 requests per user in a rolling 24-hour window.
- Caps each message at 4,000 characters and output at 700 tokens.

Current OpenAI API pricing: https://developers.openai.com/api/docs/pricing

## 3. Safe test order

1. Configure SMTP and verify email signup/confirmation.
2. Sign in, add a manual title, update its progress, and add a review.
3. Reload the app and verify cloud records return.
4. Sign out, sign into a different test account, and verify the first account's entries do not appear.
5. Configure `OPENAI_API_KEY`, send one assistant message, and verify the conversation persists after reload.
