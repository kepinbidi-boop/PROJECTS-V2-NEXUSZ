# Nexus TAV V3 Online — Implementation Plan

## Goal
Deliver an account-based, online-first Nexus TAV with reliable cloud persistence, XP/achievement integrity, portable backup and offline-friendly study workflows while preserving V2.1 as recovery baseline.

## Existing app facts
- Legacy app is a single large `index.html` with LocalStorage learning state.
- LocalStorage key: `nexus_tav_ultra_detail_v2`.
- Music is separately stored in IndexedDB `nexus_tav_music_library_v1`, object store `tracks`.
- V2.1 branch remains the rollback/recovery source.

## Implemented in this staging increment
- V3 branch and migration runbooks.
- Byte-for-byte V2 copy at `public/legacy/index.html`; V2 source file remains untouched.
- Online login/signup shell, local/cloud data choice, Supabase JS client initialization and LocalStorage workspace bridge.
- Supabase cloud workspace table, RLS ownership, optimistic revision RPC, legacy one-time import RPC, and separate idempotent XP event ledger.
- Cloudflare Worker staging at https://nexus-tav-v3.nexus-tav-online.workers.dev/.
- Browser Rendering smoke test verified HTTP 200, correct app title, Supabase JS global loaded and legacy iframe readyState complete.
- CI passes V3 adapter tests and existing V2 recovery regression tests.

## Important staging limitations
- Cloudflare Worker currently proxies pinned GitHub Raw assets. It is not yet a self-contained Workers Static Assets build.
- Supabase Auth Site URL / Redirect URL allowlist and a real email/login flow have not been validated.
- V2 XP bridging accepts a small fixed set of event types, but because the current V2 client is untrusted it can be imitated within the daily cap. Not anti-cheat.
- Music blobs and profile photos remain device-local; IndexedDB migration is not implemented.
- Import/export for the new cloud workspace still needs a dedicated versioned cloud backup flow.

## Delivery stages
1. Keep V2.1 stable branch and CI green.
2. Restore and audit existing Supabase project.
3. Build backend schema, policies and auth-aware RPC functions.
4. Refactor frontend with a migration-safe online shell and data adapter.
5. Test signup/login, cloud persistence, XP idempotency, achievement logic, import/export, offline queue, music and mobile layout.
6. Move hosting from pinned raw proxy to actual Workers Static Assets.
7. Configure Auth URLs and a production domain.
8. Run security advisors, browser E2E and restore tests.
9. Production launch only after staging acceptance and rollback backup.

## Current cloud resources
- Supabase organization `yfnwgyxhgvzceqwiemko` (Free tier).
- Supabase project `fxvbvyhxtprfxwgocnnn`, region `ap-southeast-2`, status ACTIVE_HEALTHY.
- Cloudflare account ID `18dd4c2ddb0c25c4edfbb292e79035f4`.
- Cloudflare Pages source control integration returned a provider internal issue, so a dedicated Worker with workers.dev was used for staging.
- No production custom domain has been configured.
