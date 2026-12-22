# Nexus TAV V3 Release Checklist

## Infrastructure
- [x] Cloudflare Workers app and workers.dev staging URL confirmed
- [x] All 17 named public website routes uploaded to native Workers Static Assets
- [x] D1 `COMMUNITY_DB` binding retained
- [x] Static `ASSETS` binding retained
- [x] Root path explicitly routed to `/index.html`
- [x] `/` and `/api/community/*` configured Worker-first
- [x] Static asset response security headers source-controlled in `cloudflare/_headers` and included in Worker version modules
- [x] Old GitHub Raw fallback removed from active Worker source
- [x] Root HTML handling set to `none` to prevent redirect loops
- [ ] Supabase project health and existing schema independently audited
- [ ] Custom production domain and redirect allowlist configured
- [ ] SMTP tested with a real external email account
- [ ] Android WebView/mobile playback and authentication acceptance passed

## Community safety controls
- [x] Per-user rate limit enforced with one atomic conditional insert
- [x] Block and message-report actions throttled
- [x] Friend removal/block closes the private conversation and cascades message/report deletion
- [ ] Verify full community lifecycle with two controlled non-minor test accounts before any wider beta

## XP and sync integrity
- [x] Exact V2 XP activity pairs mapped to server-approved events
- [x] LocalStorage-only XP edits rejected by the V3 bridge
- [x] Aggregate XP read avoids REST row-limit truncation
- [x] XP backup export paginates the ledger
- [x] Legacy imported XP excluded from verified leaderboard ranking
- [x] XP caps, duplicate replay and leaderboard accounting covered by rolled-back database tests

## Data/security
- [x] Workspace reads owner-scoped by RLS
- [x] Workspace table added to Supabase Realtime publication
- [x] Revision conflicts pause sync rather than silently overwrite
- [ ] RLS ownership policies independently verified for every exposed user table/operation
- [ ] Leaked-password protection enabled
- [ ] SECURITY DEFINER RPC grants and search paths receive final review
- [ ] Private backup/media access tested
- [ ] Data retention and deletion workflow documented
- [ ] Child/guardian consent and privacy impact assessment completed before public community access

## User flows
- [ ] Signup, login, logout and password reset accepted with a real email account
- [ ] Save, reload and second-device sync with two controlled accounts
- [ ] Revision conflict and offline/reconnect tested in real browsers
- [ ] Verified quiz, XP and achievements accepted
- [ ] Export, preview and restore tested
- [ ] Invalid import leaves current data untouched
- [ ] V2 legacy migration round trip verified
- [ ] Music library export/import and learning reset isolation verified
- [ ] Android WebView local audio and YouTube playback verified

## Release
- [ ] Current CI run #281 and live staging endpoint smoke pass on Worker version 38
- [ ] Staging acceptance completed
- [ ] Backup restore and rollback tested
- [ ] Course content and quiz keys reviewed against current curriculum sources
- [ ] Production deployment confirmed healthy
