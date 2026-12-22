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
- Community code includes opt-in exact friend lookup, requests, friend-only presence, text chat, atomic per-user rate limits, throttled block/report actions, and chat-history deletion when a friendship is removed or a user is blocked; it remains beta and is not approved for public access to minors.

## Staging state — 2026-12-22 10:02 UTC
- URL: https://nexus-tav-v3.nexus-tav-online.workers.dev/
- Community: https://nexus-tav-v3.nexus-tav-online.workers.dev/community.html
- Worker: `nexus-tav-v3`
- Active Worker version: `38` (`87ab14fe-75c6-4c37-96ce-0e40def73196`).
- Latest deployment: `bf201435-b00a-4e33-b4e4-15e7391ff34b`, serving 100% traffic.
- All 17 named public website routes are included in the native Cloudflare Static Assets manifest: the gateway, legacy learning app, learning modules, search/discovery, legal/trust pages and community beta.
- `ASSETS` and D1 `COMMUNITY_DB` bindings are both present.
- Worker-first routing covers `/` and `/api/community/*`; the root handler maps to `/index.html`.
- Root HTML handling is `none`, avoiding the `/` → `/index.html` → `/` redirect loop while the Worker explicitly maps `/` to `/index.html`.
- Security headers are sourced from `cloudflare/_headers` and included as a named `_headers` module in Worker versions; active version 38 reports CSP, nosniff, referrer policy, frame protection and noindex.
- The active Worker uses the native `ASSETS` binding for static files; it no longer needs the old GitHub Raw fallback.

## CI and acceptance status
- CI run #280 passed all steps after the root redirect-loop fix on version 35, including live staging, recovery, discovery, quiz and brand/privacy checks.
- CI run #281 for the community hardening commit passed local browser E2E (4/4), but its first live-staging attempt correctly caught a missing `nosniff` header on intermediate versions 36/37. Version 38 restored the source-controlled `_headers`; a new failed-job retry is queued and must pass before marking this commit accepted.
- Real signup/login, two-account Realtime sync, offline retry, backup restore and Android WebView playback still require controlled acceptance tests.

## Remaining launch blockers
1. Complete current live staging smoke test for version 38 and the community hardening commit.
2. Configure Supabase Site URL/Redirect URLs and custom SMTP, then test with real external email accounts.
3. Enable leaked-password protection in Supabase Auth and finish the SECURITY DEFINER RPC grant/search-path review. Current audit shows three authenticated-callable RPCs; their bodies use `auth.uid()` and an empty `search_path`, so do not revoke them blindly.
4. Independently verify RLS for every exposed table and operation. Current lint reports several RLS-enabled tables with no policies; these deny direct API access and require intentional RPC-path validation rather than adding broad policies.
5. Complete child/guardian consent, privacy impact review, moderation, reporting, retention and deletion controls before public community or registration for minors.
6. Review course content and quiz keys with a teacher against official curriculum sources; Semester 2 sequence is enrichment, not the school's official ATP.
7. Verify local audio and YouTube playback on Android browser/WebView with real user gestures and file permissions.
8. Keep community discovery, presence, messaging and XP sharing opt-in; do not add public visit-count or "smartest" rankings or child profiling.
