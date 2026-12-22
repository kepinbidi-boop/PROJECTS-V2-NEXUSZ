# Pembelajaran AI V3 — Implementation Status (2026-12-22)

## Free-first approach
- No paid Supabase database branch created.
- Community data uses Cloudflare D1 `pembelajaran-ai-social-free`.
- No paid AI API, media storage or custom domain added.
- Staging remains separate from `main`; existing Supabase Auth and verified quiz backend are reused.

## Implemented in `nexus-tav-v3-online`
- Email/password gateway, password recovery UI, local/cloud source choice, cloud export/restore and the V2 legacy learning iframe.
- Revision-checked cloud workspace save and conflict pause; Supabase Realtime listener for cross-device workspace updates.
- Owner-scoped RLS for workspace and XP reads; workspace table added to the Supabase Realtime publication.
- Search enhancement for local curriculum content, on-demand Wikimedia image discovery and a YouTube search shortcut using the official player path.
- Music URL playback supports HTTPS direct audio and official YouTube embed; local audio stays in IndexedDB.
- Expanded Semester 2 materials, TAV Fase E enrichment and component encyclopedia.
- Community code includes opt-in exact friend lookup, requests, friend-only presence, text chat, atomic per-user rate limits for heartbeat (10/min), friend-tag search (30/min), block (10/min) and report (5/min), same-origin CORS preflight, 24-hour presence metadata cleanup, and report-aware chat closure: unreported conversations are deleted while reported evidence is retained with member access revoked; it remains beta and is not approved for public access to minors.

## Staging state — 2026-12-22 10:08 UTC
- URL: https://nexus-tav-v3.nexus-tav-online.workers.dev/
- Community: https://nexus-tav-v3.nexus-tav-online.workers.dev/community.html
- Worker: `nexus-tav-v3`
- Active Worker version: `40` (`bf61d96c-93a4-4e31-b93b-aa072e888661`).
- Latest deployment: `8ab180b6-a5a6-469f-a6a3-ac1300d176a2`, serving 100% traffic.
- All 17 named public website routes are included in the native Cloudflare Static Assets manifest: the gateway, legacy learning app, learning modules, search/discovery, legal/trust pages and community beta.
- `ASSETS` and D1 `COMMUNITY_DB` bindings are both present.
- Worker-first routing covers `/` and `/api/community/*`; the root handler maps to `/index.html`.
- Root HTML handling is `none`, avoiding the `/` → `/index.html` → `/` redirect loop while the Worker explicitly maps `/` to `/index.html`.
- Security headers are sourced from `cloudflare/_headers` and included as a named `_headers` module in Worker versions; active version 38 reports CSP, nosniff, referrer policy, frame protection and noindex.
- The active Worker uses the native `ASSETS` binding for static files; it no longer needs the old GitHub Raw fallback.

## CI and acceptance status
- CI run #280 passed all steps after the root redirect-loop fix on version 35, including live staging, recovery, discovery, quiz and brand/privacy checks.
- CI run #281 passed all steps after version 38 restored the source-controlled `_headers` module.
- CI run #288 for commit `548069d4d46cab8dd2fe72a65e0e64aacd5a1ea4` passed all steps on Worker version 39.
- CI run #293 for commit `bee76e97dff9aae324faec3d1bf2c3f4b12f2165` passed all steps on Worker version 40: local browser E2E (4/4), live staging endpoints, workspace recovery, discovery/curriculum navigation, verified quiz, and brand/privacy/game/media checks.
- Community contract checks cover auth gating, atomic rate limits, search/heartbeat throttles, presence expiry, report-aware deletion and same-origin preflight configuration.
- D1 synthetic lifecycle checks confirmed unreported chat deletion cascades to members/messages, reported evidence survives member-access revocation, and all synthetic test rows were removed afterward. This is a database-behavior test, not a real two-account social acceptance test.
- Real signup/login, two-account Realtime sync, offline retry, backup restore and Android WebView playback still require controlled acceptance tests.

## Remaining launch blockers
1. Configure Supabase Site URL/Redirect URLs and custom SMTP, then test real external email signup, recovery and logout.
2. Enable leaked-password protection in Supabase Auth and finish the SECURITY DEFINER RPC grant/search-path review. Current audit shows three authenticated-callable RPCs; their bodies use `auth.uid()` and an empty `search_path`, so do not revoke them blindly.
3. Independently verify RLS for every exposed table and operation. Current lint reports several RLS-enabled tables with no policies; these deny direct API access and require intentional RPC-path validation rather than adding broad policies.
4. Complete two-account/two-device sync, friend-request, block, report and moderation acceptance tests with controlled test accounts.
5. Complete child/guardian consent, privacy impact review, moderation ownership, retention schedule and user deletion workflow before public community or registration for minors. Reported message evidence currently has no in-product moderator queue or approved retention schedule.
6. Review course content and quiz keys with a teacher against official curriculum sources; Semester 2 sequence is enrichment, not the school's official ATP.
7. Verify local audio and YouTube playback on Android browser/WebView with real user gestures and file permissions.
8. Keep community discovery, presence, messaging and XP sharing opt-in; do not add public visit-count or "smartest" rankings or child profiling.
