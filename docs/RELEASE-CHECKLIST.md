# Nexus TAV V3 Release Checklist

## Infrastructure
- [ ] Supabase project ACTIVE_HEALTHY and existing schema audited
- [ ] Cloudflare Workers app project exists; workers.dev/domain confirmed
- [ ] Secrets set in deployment environment, not committed
- [ ] Production and staging environments isolated
- [ ] HTTPS and correct domain verified

## XP and sync integrity
- [x] Exact V2 XP amount/reason messages mapped to server-approved XP events
- [x] LocalStorage-only XP edits rejected by the V3 bridge
- [x] Aggregate XP read avoids REST row-limit truncation
- [x] XP backup export paginates the complete ledger
- [x] Legacy imported XP excluded from verified leaderboard ranking
- [x] XP RPC acceptance, duplicate replay, 25-event daily cap, aggregate total, and leaderboard accounting (6/6 passed; transaction rolled back)

## Data/security
- [x] Transaction smoke test: one-time migration, XP idempotency, workspace XP stripping, revision conflicts, cross-user isolation and anonymous rejection (9/9 passed; transaction rolled back)
- [ ] RLS enabled on all exposed user tables
- [ ] Ownership policies verified for SELECT/INSERT/UPDATE/DELETE
- [ ] Browser bundle contains publishable key only
- [ ] XP award endpoint cannot accept client total or achievement flag
- [ ] Idempotency and replay protection pass
- [ ] Private backup/media storage access tested
- [ ] Supabase security and performance issues reviewed

## User flows
- [ ] Signup, login, logout, reset password
- [ ] Save, reload, second device sync
- [ ] Study session, quiz, XP, achievements
- [ ] Export JSON
- [ ] Preview and restore import
- [ ] Invalid import leaves current data untouched
- [ ] Offline queue and reconnect sync
- [ ] V2 legacy migration and round trip
- [ ] Music library export/import and learning reset isolation
- [ ] Mobile usability

## Release
- [ ] CI unit and contract tests pass
- [ ] Browser E2E tests pass
- [ ] Staging acceptance completed
- [ ] Backup restore verified
- [ ] Rollback procedure documented and tested
- [ ] Production deploy confirmed healthy
