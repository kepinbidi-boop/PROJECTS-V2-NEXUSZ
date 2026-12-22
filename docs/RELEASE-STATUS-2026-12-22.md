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
- Community code includes opt-in exact friend lookup, requests, friend-only presence, text chat, rate limits, block and report; it remains beta and is not approved for public access to minors.

## Staging state — 2026-12-22 09:47 UTC
- URL: https://nexus-tav-v3.nexus-tav-online.workers.dev/
- Community: https://nexus-tav-v3.nexus-tav-online.workers.dev/community.html
- Worker: `nexus-tav-v3`
- Active Worker version: `34` (`c777794d-7d4b-493f-817d-753174c94919`).
- Latest deployment: `cb784eaa-dba5-4c82-bb39-5acf75bfe345`, serving 100% traffic.
- All 17 named public website routes are included in the native Cloudflare Static Assets manifest: the gateway, legacy learning app, learning modules, search/discovery, legal/trust pages and community beta.
- `ASSETS` and D1 `COMMUNITY_DB` bindings are both present.
- Worker-first routing covers `/` and `/api/community/*`; the root handler maps to `/index.html`.
- Response headers include CSP, nosniff, referrer policy, frame protection and noindex.
- The active Worker retains defensive legacy fallback code for mapped missing assets; normal known routes should be served by the attached static bundle. Removing that dead fallback from the deployed source is a cleanup item, not a reason to revert staging.

## CI and acceptance status
- Browser-local E2E tests passed in the previous CI attempt.
- Latest live staging smoke retries encountered a transient `fetch failed`; the current rerun must complete before marking the deployed version E2E-accepted.
- Real signup/login, two-account Realtime sync, offline retry, backup restore and Android WebView playback still require controlled acceptance tests.

## Remaining launch blockers
1. Complete current live staging smoke test for version 34.
2. Configure Supabase Site URL/Redirect URLs and custom SMTP, then test with real external email accounts.
3. Enable leaked-password protection and review SECURITY DEFINER RPC grants/search paths.
4. Independently verify RLS for every exposed table and operation.
5. Complete child/guardian consent, privacy impact review, moderation, reporting, retention and deletion controls before public community or registration for minors.
6. Review course content and quiz keys with a teacher against official curriculum sources; Semester 2 sequence is enrichment, not the school's official ATP.
7. Verify local audio and YouTube playback on Android browser/WebView with real user gestures and file permissions.
8. Keep community discovery, presence, messaging and XP sharing opt-in; do not add public visit-count or "smartest" rankings or child profiling.
