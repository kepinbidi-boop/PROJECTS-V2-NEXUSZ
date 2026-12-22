# Nexus TAV V3 Online Architecture

## Staging entry point
- Public staging URL: https://nexus-tav-v3.nexus-tav-online.workers.dev/
- Cloudflare Worker: `nexus-tav-v3`; source tracked at `cloudflare/worker.js`.
- Current staging Worker is a pinned GitHub Raw proxy, not yet a self-contained Workers Static Assets build. Replace before production.

## Migration-safe application shell
- V2 learning screens and content remain unchanged in `public/legacy/index.html`.
- V3 gateway offers account login/signup, local/cloud source selection, sync status, and a same-origin iframe for the legacy app.
- The legacy source uses LocalStorage key `nexus_tav_ultra_detail_v2`; the V3 parent detects writes and synchronizes a sanitized copy.
- Parent-side reconciliation can reload the legacy iframe so offline XP queue retries and cloud restores become visible in the V2 in-memory interface.
- V2.1 Stability remains the fallback.

## Cloud data model
- Supabase Auth + PostgreSQL is the source of truth for account identity, cloud workspace and XP ledger.
- The cloud workspace preserves the V2 study state, including lesson progress, notes, favorites, practice answers, study statistics, game stats and other inputs used to calculate legacy achievements.
- V2 `getAchievements()` derives badges from those synchronized study fields; it is not yet a separate server-issued achievement ledger. The profile-photo achievement is device-specific because photos remain local.
- `xp_events` is a separate append-only ledger. XP is excluded from editable workspace JSON.
- Workspace writes use an ownership-checked SECURITY DEFINER RPC with a locked search_path and optimistic revision checks.
- RPC accepts only fixed XP reasons (+8/+4/+1), de-duplicates event UUIDs and caps awards at 25 per user per database day.
- The current V2 bridge detects the resulting local XP delta. A modified browser can imitate these fixed events up to the daily cap. This is an abuse limit, not proof of correct quiz answers; XP is still gamification, not proctored assessment.
- Anonymous-auth users are rejected by explicit JWT is_anonymous checks in both RLS and privileged RPCs.

## Sync and recovery
- LocalState stays in LocalStorage as V2-compatible cache.
- Cloud sanitizer strips client XP, local profile photo and device-local music blob/object URL metadata.
- Server returns a monotonic workspace revision. Stale writes are rejected rather than overwriting another device.
- Revision conflict pauses sync until learner explicitly loads cloud or overwrites after a local recovery download.
- XP event queue uses stable UUID event IDs and retries when connectivity returns.
- V2 raw state is not deleted during migration. Local export/import remains available in the legacy app; cloud writes observe the imported LocalStorage state.
- Music bytes in IndexedDB store `nexus_tav_music_library_v1/tracks` are not migrated in this release.

## Hosting and launch gates
- Current Worker fetches pinned GitHub Raw assets; package into Workers Static Assets before production.
- Supabase Auth Site URL and Redirect URLs must include the staging origin `https://nexus-tav-v3.nexus-tav-online.workers.dev/` before real email confirmation flow is relied upon.
- Actual account signup/login, second-device sync, offline retry and complete import/export round-trip still need acceptance with a real test account.
- No custom production domain has been configured.
- Add server-issued quiz attempts before claiming XP is tamper-resistant; add a dedicated achievement ledger if authoritative cross-device unlock records are required.
- Run Supabase advisors, browser E2E, RLS isolation and rollback tests before production.
