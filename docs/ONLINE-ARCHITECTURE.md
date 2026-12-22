# Nexus TAV V3 Online Architecture

## Staging entry point
- Public staging URL: https://nexus-tav-v3.nexus-tav-online.workers.dev/
- Cloudflare Worker: `nexus-tav-v3`; source tracked at `cloudflare/worker-v3-social.js`.
- The 17 named website routes are attached through Cloudflare Workers Static Assets: gateway, CSS/config/JS modules, legacy learning app, learning enhancements, favicon, about, privacy, terms, editorial and community pages.
- D1 `COMMUNITY_DB` and static asset `ASSETS` bindings are attached to the same Worker.
- `/` and `/api/community/*` are Worker-first. The root handler explicitly fetches `/index.html`; other matching files are served directly by the static asset layer.
- Root HTML handling is `none` so the Worker can map `/` to `/index.html` without a Cloudflare auto-trailing-slash redirect loop.
- `cloudflare/_headers` is the source of truth for response security headers and is included as a `_headers` text module in each Worker version upload; do not replace the Worker module list without carrying this module forward.
- The current Worker source fetches static pages through `ASSETS`; the old GitHub Raw fallback has been removed.

## Migration-safe app shell
- V2 learning screens/content stay unchanged in `public/legacy/index.html`.
- V3 gateway provides email/signup, local/cloud source choice, sync status, cloud JSON export/restore and a same-origin legacy iframe.
- V2 LocalStorage key is `nexus_tav_ultra_detail_v2`. Parent observes writes and syncs a sanitized workspace.
- Same-origin storage reconciliation reloads the legacy iframe after parent writes, so offline queue retries and cloud restores become visible.
- Workspace updates use Supabase Realtime with revision checks. If local edits or an in-flight save are detected, the update is held and the UI asks the learner to resolve the conflict instead of silently overwriting the device.
- V2.1 Stability remains fallback.

## Cloud data model and controls
- Supabase Auth + PostgreSQL stores identity, workspace state and XP ledger. XP totals use a database aggregate RPC rather than summing a paginated REST response.
- Cloud workspace preserves V2 state used by derived achievements: study time, lesson progress, practice answers, notes, favorites, quiz attempts, streaks/logins and game stats.
- V2 `getAchievements()` derives badge unlocks from synchronized workspace data; there is not yet a separate server-issued achievement ledger. Profile-photo badge stays device-specific because photos remain local.
- `xp_events` is append-only and separated from editable workspace JSON.
- V2 `addXP()` sends a same-origin activity message with the exact amount and label; V3 maps only known V2 activity pairs to server-approved event reasons. LocalStorage-only XP edits are rejected.
- XP event UUIDs are idempotent and capped at 25 per user per database day. A browser can still imitate accepted practice event messages, so XP is not anti-cheat or proof of learning.
- Transaction smoke tests cover migration, XP idempotency, revision conflicts, cross-user isolation and anonymous rejection; test transactions were rolled back.

## Community privacy and evidence lifecycle
- Presence is a temporary online indicator; stale rows older than 24 hours are removed during heartbeat processing. Friends are displayed online only within the five-minute activity window.
- Per-user rate-limit checks use a single conditional insert rather than a count-then-insert race. Heartbeat (10/min), friend-tag search (30/min), block (10/min) and report (5/min) endpoints have dedicated limits.
- Community JSON responses and CORS preflight allow only the staging site origin; CORS is an additional browser boundary, not a replacement for token authentication.
- Blocking or removing a friend closes both users' chat access. Unreported conversations are deleted using D1 foreign-key cascades; conversations containing reports are retained for review but their participant memberships are removed so neither side can continue accessing the chat.
- D1 synthetic tests checked both lifecycle paths and verified cleanup of test rows. They do not replace two-account tests or a moderator workflow.
- A moderator queue, responsible review owner, report retention period and account deletion flow are still launch blockers.

## Import/export and recovery
- Cloud export creates a versioned JSON backup with a SHA-256 checksum and XP ledger for audit.
- Cloud restore validates format/version/checksum, downloads local and current cloud recovery snapshots, then applies workspace with optimistic revision.
- XP ledger in a backup is informational only; restore never imports or fabricates XP. The target account's XP ledger remains authoritative.
- Music blobs in IndexedDB store `nexus_tav_music_library_v1/tracks` and profile photos remain device-local in this release.

## Hosting and launch gates
- Cloudflare Worker version 40 serves 100% staging traffic; all 17 named public routes are present in the native Static Assets manifest.
- Version 40 combines the no-redirect root fix with atomic community rate limiting for heartbeat and tag search as well as block/report actions, same-origin CORS preflight, 24-hour stale-presence cleanup, deletion of unreported conversations, and retention of reported evidence while both participants' access is revoked.
- Static headers include CSP, nosniff, referrer policy, frame protection and noindex; these are materialized from the tracked `cloudflare/_headers` module.
- The Worker runs first for `/` and `/api/community/*`; static asset requests are served directly.
- Configure Supabase Auth Site URL/Redirect URLs and custom SMTP for `https://nexus-tav-v3.nexus-tav-online.workers.dev/`; see `docs/AUTH-SETUP.md`.
- Real signup/login, two-device sync, offline retry, restore and RLS isolation still require acceptance with controlled real accounts.
- No production custom domain.
- Server-issued quiz attempts are required before XP is tamper-resistant. Community stays beta until child/guardian consent, moderation, retention and deletion controls are reviewed.
