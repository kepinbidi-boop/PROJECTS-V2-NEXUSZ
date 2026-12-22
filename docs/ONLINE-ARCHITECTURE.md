# Nexus TAV V3 Online Architecture

## Runtime
Cloudflare Workers serves static frontend assets and app API routes. Supabase is the system of record for identity and user learning data. Frontend uses Supabase publishable key only; privileged credentials remain server-side.

## Trust boundaries
1. Browser UI is untrusted: never accept XP totals, achievement flags, streaks, or admin roles as authority.
2. Authenticated requests use Supabase Auth identity.
3. RLS restricts every row to its owner; update policies include both USING and WITH CHECK.
4. XP award operation is transactional and idempotent; no service-role key in browser.
5. Private backups and media require authenticated ownership checks and file size/type limits.

## Sync model
Use activity/event records with UUID idempotency keys, not full profile replacement. Local IndexedDB queues activity while offline; on reconnect, server deduplicates and returns canonical totals. Conflicting profile preferences may use per-field last-write-wins; study activity must not.

## Import/export
Versioned JSON format with manifest, schema version, exported timestamp, user data sections and checksum. Import stages/validates then transactionally applies. A snapshot and restore option precede overwrite. Legacy 2026.08 / V2 LocalStorage require explicit migration functions, not bypassing validation.

## Observability
Structured logs, client-visible sync diagnostics without secrets, CI tests for unit/contract logic, browser E2E, and Supabase security/performance issue checks.

## Release gates
- Auth/signup and session persistence
- RLS isolation
- XP replay/idempotency and tampering tests
- Achievement unlock consistency
- Import invalid/valid atomicity
- Export -> clean restore round trip
- Offline queued activity and reconnect
- Browser refresh/reload
- IndexedDB music remains intact through learning-data reset/import
- Mobile viewport and accessibility smoke tests
- Verified staging deployment, HTTPS, rollback backup
