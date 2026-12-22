# Nexus TAV V3 Release Checklist

## Infrastructure
- [x] Cloudflare Workers app exists and workers.dev subdomain is enabled
- [x] Core learning bundle uploaded and attached through Workers Static Assets
- [x] D1 `COMMUNITY_DB` binding retained on the deployed Worker
- [x] Static asset response security headers configured
- [ ] Remaining legal/community routes moved off GitHub Raw fallback
- [ ] Supabase project ACTIVE_HEALTHY and existing schema audited
- [ ] Secrets configured in deployment environment, not committed
- [ ] Production and staging environments isolated
- [ ] Custom production domain and redirect allowlist configured
- [ ] HTTPS/browser smoke test and Android WebView acceptance passed

## XP and sync integrity
- [x] Exact V2 XP amount/reason messages mapped to server-approved XP events
- [x] LocalStorage-only XP edits rejected by the V3 bridge
- [x] Aggregate XP read avoids REST row-limit truncation
- [x] XP backup export paginates the complete ledger
- [x] Legacy imported XP excluded from verified leaderboard ranking
- [x] XP RPC acceptance, duplicate replay, 25-event daily cap, aggregate total, and leaderboard accounting (6/6 passed; transaction rolled back)

## Data/security
- [x] Transaction smoke test: one-time migration, XP idempotency, workspace XP stripping, revision conflicts, cross-user isolation and anonymous rejection (9/9 passed; transaction rolled back)
- [x] Workspace reads are owner-scoped by RLS
- [x] Realtime is enabled only for the owner-scoped workspace table
- [ ] RLS ownership policies independently verified for every exposed user table and operation
- [ ] Browser bundle contains publishable key only
- [ ] Leaked-password protection enabled
- [ ] SECURITY DEFINER RPC grants and search paths receive final independent review
- [ ] Private backup/media storage access tested
- [ ] Data deletion/retention workflow documented

## User flows
- [ ] Signup, login, logout, and reset password with a real email account
- [ ] Save, reload, and second-device sync with two controlled sessions
- [ ] Revision conflict and offline/reconnect flow tested in real browsers
- [ ] Study session, verified quiz, XP, and achievements accepted
- [ ] Export JSON
- [ ] Preview and restore import
- [ ] Invalid import leaves current data untouched
- [ ] V2 legacy migration and round trip
- [ ] Music library export/import and learning reset isolation
- [ ] Mobile usability and Android WebView playback verified

## Release
- [ ] CI unit and contract tests pass for current release commit
- [ ] Browser E2E and live staging endpoint tests pass for current deployment
- [ ] Staging acceptance completed
- [ ] Backup restore verified
- [ ] Rollback procedure documented and tested
- [ ] Child/guardian consent, privacy and moderation review completed
- [ ] Production deploy confirmed healthy
