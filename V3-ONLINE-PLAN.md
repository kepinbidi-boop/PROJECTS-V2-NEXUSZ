# Nexus TAV V3 Online — Implementation Plan

## Goal
Deliver a genuinely online, account-based Nexus TAV with reliable cloud persistence, XP and achievement integrity, portable backups, and offline-friendly study workflows while preserving V2.1 as the recovery baseline.

## Baseline
- Legacy app is a single large `index.html` and LocalStorage-backed learning state.
- Learning state key: `nexus_tav_ultra_detail_v2`.
- Music library uses IndexedDB `nexus_tav_music_library_v1`, object store `tracks`; treat it as a separate migration/backup concern.
- V2.1 stability branch remains untouched as the fallback source.

## Target stack
- Cloudflare Workers + Static Assets for the app and server/API surface (new Cloudflare projects are recommended on Workers rather than Pages).
- Supabase Auth + PostgreSQL for user accounts and durable cloud progress.
- Supabase Storage or R2 for user-uploaded/large backup and media files, selected after reviewing current music storage behavior.
- IndexedDB for local cache and offline pending actions.
- GitHub Actions for CI and browser integration tests.

## Data model (initial proposal)
- profiles: user profile linked to auth.users
- progress_items: per-user lesson/topic progress
- study_sessions: validated study-session records
- practice_attempts: scored quiz/practice records
- xp_events: append-only ledger with idempotency key, source activity, awarded XP
- user_achievements: achievement grants with unique user+achievement constraint
- backup_snapshots: metadata for export/restore versions; payload stored privately if cloud backup files are enabled

All user-owned tables must have RLS and explicit ownership policies. Never expose service-role credentials in browser code.

## XP and achievements
- Browser sends a validated activity event, not a claimed XP total.
- Server/database function verifies eligible activity, awards XP once using a unique idempotency key, and appends an XP ledger record.
- Total XP is derived or updated transactionally.
- Achievement criteria are evaluated from trusted activity records and grants are unique per user+achievement.

## Import/export and recovery
- Export portable, versioned JSON with app/version metadata, checksum, data sections, and explicit exclusion/handling of media.
- Import validates format, schema, limits, duplicate events, and ownership before preview.
- Create a recoverable snapshot before applying import.
- Restore/import must be atomic: either all valid state is applied or none.
- Preserve original V2 raw backup and never overwrite it during migration.
- Separate music export/import from learning progress if IndexedDB media remains independent.

## Offline behavior
- Cache read-only learning content and current progress in IndexedDB.
- Queue idempotent study events while offline.
- Synchronize after reconnect; resolve conflicts by event IDs and server timestamps, not whole-state overwrite.
- Show explicit sync status and unsynced count to the user.

## Delivery stages
1. Keep V2.1 stable branch and CI green.
2. Create V3 branch and inspect existing cloud resources/permissions.
3. Restore and audit the existing Supabase project; do not create duplicate infrastructure.
4. Implement schema, RLS, Auth, API functions, and integration tests.
5. Refactor V2 frontend into modular app structure and add cloud/offline data adapter.
6. Add migration assistant from V2 LocalStorage/JSON backups and legacy formats.
7. Deploy staging/preview only; test sign-up/login, multi-device state, XP idempotency, achievements, import/export, reload, offline queue, IndexedDB music, mobile layout, and security.
8. Fix all release-blocking issues; run Supabase security/performance advisors and browser tests.
9. Publish production only after staging acceptance and verified backup/restore.
10. Keep rollback route to V2.1 and documented recovery steps.

## Launch acceptance criteria
- App loads over HTTPS and supports account signup/login.
- User data persists after reload and on a second device.
- No cross-user data access (RLS tests).
- XP cannot be fabricated by changing client requests and repeated requests do not double-award.
- Achievement grants are consistent and idempotent.
- Import errors do not partially mutate data; valid imports are previewed and recoverable.
- JSON export can be restored to a clean account.
- Offline activity synchronizes without losing or duplicating events.
- Existing V2 learning data and music have a tested migration path.
- CI, browser integration tests, and backend advisors pass.
- Production deploy and custom domain are verified, not assumed.

## Current blockers / access findings
- Supabase organization: `yfnwgyxhgvzceqwiemko` (Free tier).
- Existing Supabase project `fxvbvyhxtprfxwgocnnn` is `INACTIVE`; database tools report not accessible. Restore and inspect it before any schema change.
- Cloudflare account connection is authenticated; account ID `18dd4c2ddb0c25c4edfbb292e79035f4`.
- Cloudflare currently has no Pages projects. Confirm whether any Workers or DNS/domain resources already exist before creating or changing them.
- No production domain has been identified yet.
- No Supabase project, database, or Cloudflare resource has been modified in this plan commit.
