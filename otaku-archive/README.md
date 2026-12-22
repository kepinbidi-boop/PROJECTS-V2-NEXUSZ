# Otaku Archive

A responsive personal archive for anime, manga, light novels, and novels.

## Live application

https://otaku-archive-narevv.vercel.app/

## Current features

- Real anime and manga metadata and poster images from Kitsu.
- Book and light-novel title/author/cover metadata from Open Library.
- Manual title entry when a public catalogue has no matching record.
- Personal library with tracking status and episode/chapter progress.
- Reviews and ratings, diary entries, custom collections, and personal statistics.
- Email/password authentication with Supabase Auth.
- Per-account private cloud records for profiles, library, reviews, diary, and collections.
- Local backup import/export.
- PWA manifest and service worker with network-first HTML to avoid stale application code.
- Archive Assistant UI and authenticated Supabase Edge Function.

## Data sources

- Anime and manga: https://kitsu.io
- Books and light novels: https://openlibrary.org

Catalogue records are requested on demand. Providers control the data, image availability, rate limits, and record quality. A missing cover is not fabricated; a placeholder is shown instead.

## Database migrations

The SQL migration history is tracked in `supabase/migrations/`:
- Core schema and row-level security
- Client IDs for idempotent per-user sync
- Per-user unique sync constraints
- AI request quota log
- Atomic per-account AI quota reservation using a Postgres advisory lock (`20261222160715`)
- Switch AI quota RPC to SECURITY INVOKER so RLS applies with caller permissions (`20261222163019`)

These files document the changes already applied to the dedicated Supabase project. Do not re-run them against the already-provisioned production database without checking the migration state first.

## Backend

The production database is a dedicated Supabase project named `otaku-archive`. It is separate from Nexus TAV.

The public client uses a Supabase publishable key. User tables have row-level security policies that restrict records to the owning authenticated user. Do not put Supabase secret/service-role keys or model API keys in this folder or in browser code.

### Email authentication

Email/password signup currently requires a working email delivery provider. Supabase's default email sender hit its sending rate limit during the end-to-end test. Configure a custom SMTP provider in the Supabase Auth settings before inviting testers.

### Cloud data model

- `profiles`
- `user_library`
- `reviews`
- `diary_entries`
- `custom_lists`
- `custom_list_items`
- `follows`
- `ai_conversations`
- `ai_messages`
- `ai_usage_log`

Local guest data is migrated on a user's first successful sign-in. After that, each account stores its local cache under a different browser key to prevent cross-account mixing.

## Archive Assistant setup

The Edge Function source is tracked at `supabase/functions/archive-assistant/index.ts`.

To activate the model:

1. In Supabase Dashboard, open **Edge Functions → Secrets** for the `otaku-archive` project.
2. Add `OPENAI_API_KEY` with a project API key. Never put this key in GitHub or in the website's JavaScript.
3. Optionally set `OPENAI_MODEL` to `gpt-6-luna` (the default).
4. No function redeployment is required after changing an Edge Function secret.

The function authenticates the user, reads only that user's library via RLS, sends only the last 12 chat messages and up to 30 recent library titles/status/scores/progress, and limits each account to 20 requests per rolling 24 hours. It does not send the user's reviews or diary as context.

AI use is billed separately by the model provider. Check current API pricing before enabling it for other users.

## Local development

Serve `index.html` through a local HTTP server. Opening it as `file://` will not support the service worker. Update the Supabase URL and publishable key only for a separate development project.

## Project isolation

- Repository: `kepinbidi-boop/PROJECTS-V2-NEXUSZ`
- Branch: `otaku-archive-v1`
- Directory: `otaku-archive/`
- Developer credit: Narevv
