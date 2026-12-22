# Nexus TAV V3 Online Architecture

## Staging entry point
- Public staging URL: https://nexus-tav-v3.nexus-tav-online.workers.dev/
- Cloudflare Worker: `nexus-tav-v3`; source tracked at `cloudflare/worker.js`.
- Current staging Worker is a pinned GitHub Raw proxy, not yet a self-contained Workers Static Assets build. Replace before production.

## Migration-safe app shell
- V2 learning screens/content stay unchanged in `public/legacy/index.html`.
- V3 gateway provides email login/signup, local/cloud source choice, sync status, cloud JSON export/restore and a same-origin legacy iframe.
- V2 LocalStorage key is `nexus_tav_ultra_detail_v2`. Parent observes writes and syncs a sanitized workspace.
- Same-origin storage reconciliation reloads the legacy iframe after parent writes, so offline queue retries and cloud restores become visible.
- V2.1 Stability remains fallback.

## Cloud data model and controls
- Supabase Auth + PostgreSQL stores identity, workspace state and XP ledger.
- Cloud workspace preserves the V2 state used by derived achievements: study time, lesson progress, practice answers, notes, favorites, quiz attempts, streaks/logins and game stats.
- V2 `getAchievements()` derives badge unlocks from synchronized workspace data; there is not yet a separate server-issued achievement ledger. Profile-photo badge stays device-specific because photos remain local.
- `xp_events` is append-only and separated from editable workspace JSON.
- RPCs verify a registered identity, use locked `search_path`, apply ownership, optimistic revision and fixed allowed XP values. XP event UUIDs are idempotent and capped at 25 per user per database day.
- The legacy compatibility bridge detects local XP deltas. A modified browser can imitate fixed activity reasons up to the daily cap. This is a rate/abuse guard, not quiz proof. Do not describe XP as anti-cheat.
- A transaction smoke test is stored at `supabase/tests/nexus_online_transaction.test.sql`. It was executed against the active project: all 11 assertions passed, and the rollback check confirmed zero test user/workspace/XP rows remain.
- Anonymous-auth users are rejected at restrictive RLS and RPC layers.

## Import/export and recovery
- Cloud export creates a versioned JSON backup with a SHA-256 checksum and XP ledger for audit.
- Cloud restore validates format/version/checksum, downloads both local and current cloud recovery snapshots, then applies workspace with optimistic revision.
- XP ledger in a backup is informational only; restore never imports or fabricates XP. The target account's XP ledger remains authoritative.
- V2 local import/export remains in the legacy app; its LocalStorage writes are observed by the V3 bridge.
- Music blobs in IndexedDB store `nexus_tav_music_library_v1/tracks` and profile photos are not migrated in this release.

## Hosting and launch gates
- Current Worker fetches pinned GitHub Raw assets; package into Workers Static Assets before production.
- Configure Supabase Auth Site URL and Redirect URLs for `https://nexus-tav-v3.nexus-tav-online.workers.dev/` before relying on real email confirmations. See `docs/AUTH-SETUP.md`.
- Real signup/login, second-device sync, offline retry, restore and RLS isolation still need acceptance with a controlled test account.
- No production custom domain.
- Server-issued quiz attempts required before XP is tamper-resistant. A separate achievement ledger can be added if authoritative unlock timestamps are needed.
