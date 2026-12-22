# Nexus TAV V3 Online Architecture

## Staging entry point
- Public staging URL: https://nexus-tav-v3.nexus-tav-online.workers.dev/
- Cloudflare Worker: `nexus-tav-v3`; source tracked at `cloudflare/worker-v3-social.js`.
- Core learning assets are attached natively through Cloudflare Workers Static Assets: gateway HTML/CSS/JS, the legacy learning application, discovery script, learning enhancements, and favicon.
- Legal and community pages still use a pinned GitHub Raw fallback. This is a staged migration, not yet a fully self-contained production bundle.
- The Worker runs before `/api/community/*`; other known fallback pages are served only when they are not present in the static bundle.

## Migration-safe app shell
- V2 learning screens/content stay unchanged in `public/legacy/index.html`.
- V3 gateway provides email login/signup, local/cloud source choice, sync status, cloud JSON export/restore and a same-origin legacy iframe.
- V2 LocalStorage key is `nexus_tav_ultra_detail_v2`. Parent observes writes and syncs a sanitized workspace.
- Same-origin storage reconciliation reloads the legacy iframe after parent writes, so offline queue retries and cloud restores become visible.
- Workspace updates are delivered through Supabase Realtime with revision checks. If local edits or an in-flight save are detected, the update is held and the UI asks the learner to resolve the conflict instead of silently overwriting the device.
- V2.1 Stability remains fallback.

## Cloud data model and controls
- Supabase Auth + PostgreSQL stores identity, workspace state and XP ledger. XP totals use a database aggregate RPC rather than summing a paginated REST response.
- Cloud workspace preserves the V2 state used by derived achievements: study time, lesson progress, practice answers, notes, favorites, quiz attempts, streaks/logins and game stats.
- V2 `getAchievements()` derives badge unlocks from synchronized workspace data; there is not yet a separate server-issued achievement ledger. Profile-photo badge stays device-specific because photos remain local.
- `xp_events` is append-only and separated from editable workspace JSON.
- V2 `addXP()` sends a same-origin activity message with the exact amount and label; the V3 parent maps only the three known V2 activity pairs to server-approved event reasons. LocalStorage-only XP edits are rejected.
- XP event UUIDs are idempotent and capped at 25 per user per database day. The RPC returns an explicit accepted flag when the daily cap is reached.
- One-time XP imported from V2 is retained as a legacy balance for the learner's own display, but excluded from verified global/weekly/monthly leaderboard totals. A browser can still imitate accepted practice event messages, so XP is not anti-cheat or proof of learning.
- A transaction smoke test is stored at `supabase/tests/nexus_online_transaction.test.sql`. It was executed against the active project: all 11 assertions passed, and the rollback check confirmed zero test user/workspace/XP rows remain.
- Anonymous-auth users are rejected at restrictive RLS and RPC layers.

## Import/export and recovery
- Cloud export creates a versioned JSON backup with a SHA-256 checksum and XP ledger for audit.
- Cloud restore validates format/version/checksum, downloads both local and current cloud recovery snapshots, then applies workspace with optimistic revision.
- XP ledger in a backup is informational only; restore never imports or fabricates XP. The target account's XP ledger remains authoritative.
- V2 local import/export remains in the legacy app; its LocalStorage writes are observed by the V3 bridge.
- Music blobs in IndexedDB store `nexus_tav_music_library_v1/tracks` and profile photos are not migrated in this release.

## Hosting and launch gates
- Nine core assets are served from a native Cloudflare Static Assets bundle; the D1 `COMMUNITY_DB` binding remains attached to the same Worker.
- Legal and community routes still use a pinned GitHub Raw fallback. Migrate these remaining files and remove the fallback before production.
- Static assets carry CSP, nosniff, referrer, frame, and noindex response headers. `/api/community/*` remains Worker-first.
- Configure Supabase Auth Site URL and Redirect URLs for `https://nexus-tav-v3.nexus-tav-online.workers.dev/` before relying on real email confirmations. See `docs/AUTH-SETUP.md`.
- Real signup/login, second-device sync, offline retry, restore and RLS isolation still need acceptance with controlled real accounts.
- No production custom domain.
- Server-issued quiz attempts are required before XP is tamper-resistant. A separate achievement ledger can be added if authoritative unlock timestamps are needed.
