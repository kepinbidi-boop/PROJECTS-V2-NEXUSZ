# Nexus TAV V3 Online Architecture

## Staging entry point
- Public staging URL: https://nexus-tav-v3.nexus-tav-online.workers.dev/
- Cloudflare Worker: `nexus-tav-v3`; source tracked at `cloudflare/worker.js`.
- Current staging Worker is a pinned GitHub Raw proxy for the assets at commit `a3047a270836ff2c030b2276ae771efa926eed98`. This is a bootstrap/staging arrangement, not a production static-asset deployment. Before production, package the files as Cloudflare Workers Static Assets and remove the runtime GitHub Raw dependency.
- A Cloudflare Pages Git integration attempt returned provider-side internal installation error; no Pages project was created.

## Migration-safe application shell
- The V2 learning application remains the source of the existing screens and learning content.
- A byte-for-byte legacy copy is served at `/legacy/index.html`.
- The V3 shell provides account login, signup, local/cloud source selection, and hosts the legacy app in a same-origin iframe.
- Parent page observes changes to the existing LocalStorage key `nexus_tav_ultra_detail_v2` and syncs a sanitized snapshot.
- V2.1 Stability remains the fallback branch.

## Runtime and trust boundaries
- Cloudflare Workers serves the staging origin. Supabase Auth + PostgreSQL stores account identity, cloud workspace state, and XP events.
- Browser code uses only the Supabase publishable key. No service-role/secret key is shipped to users.
- Every cloud-owned table has RLS and user ownership rules.
- Anonymous-auth users are rejected by restrictive RLS policies and privileged RPC checks; regular registered accounts are required.
- Workspace writes go through a constrained RPC with optimistic revision checks. Client XP and device-only media fields are stripped.
- XP is a separate append-only event ledger. RPC accepts fixed activity reasons, assigns fixed values, deduplicates event IDs, and caps at 25 events per user per database day.
- The current legacy compatibility bridge detects the local XP delta. A modified client can still imitate fixed event reasons up to the daily cap. This limits abuse but does not prove quiz completion; leaderboard XP is gamification, not a proctored assessment. A later release must issue quiz attempts from a trusted server and validate answers there.
- Profile photos, music blobs, object URLs and IndexedDB track IDs remain device-local in this stage.

## Sync behavior
- Local learning state remains the V2 JSON model in LocalStorage; the adapter caches it locally.
- Cloud payload removes `stats.xp`, local photo, and local music properties.
- Server returns a monotonic revision. Writes compare expected revision; stale writers are rejected rather than overwriting newer cloud state.
- On a revision conflict, auto-sync pauses and the learner must choose to load cloud or overwrite after downloading a local recovery file.
- Pending XP awards are queued with UUID idempotency keys and retried after reconnect.

## Legacy migration and recovery
- First sign-in checks for existing local V2 data. Learner can choose cloud or device state.
- Raw LocalStorage bytes are downloaded before importing or overwriting.
- One DB transaction creates a cloud workspace and records historical XP once; existing local data is not deleted.
- IndexedDB music bytes are not migrated in this stage; moving its metadata is not proof that file blobs were moved.

## Release gates still required
- Set Supabase Auth Site URL and Redirect URL allowlist for the Workers staging URL and production domain.
- Verify actual email signup confirmation and password login with a real test account.
- Browser test multi-device save/sync, XP idempotency, import conflict, offline queue, and sign-out.
- Move from GitHub Raw proxy to immutable Workers Static Assets bundle.
- Add proper server-issued practice attempts before treating XP as tamper-resistant.
- Add migration/backup for IndexedDB music and device photos.
- Run RLS isolation tests, Supabase advisors, E2E tests and rollback verification before public production.
