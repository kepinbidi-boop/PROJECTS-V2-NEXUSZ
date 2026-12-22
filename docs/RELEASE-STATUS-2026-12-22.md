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

## Staging state — 2026-12-22 12:08 UTC
- URL: https://nexus-tav-v3.nexus-tav-online.workers.dev/
- Community: https://nexus-tav-v3.nexus-tav-online.workers.dev/community.html
- Worker: `nexus-tav-v3`
- Active Worker version: `48` (`087dc09c-8de0-4663-8c29-88b6bb7da981`).
- Latest deployment: `94831799-2dac-4383-8624-bcc38a2fd2bd`, serving 100% traffic.
- Version 48 infers browser MIME types for HTML, CSS, JavaScript, SVG, JSON and text assets when a Worker-first asset response omits `Content-Type`.
- The version retains the native static asset bundle, `ASSETS` and D1 `COMMUNITY_DB` bindings.
- Worker-first routing now covers `/*`. The Worker serves the matching asset through `ASSETS.fetch` and applies CSP, nosniff, referrer policy, frame protection and noindex to generated responses. This is a deliberate beta trade-off to make response headers verifiable across all routes.
- Root HTML handling remains `none`; the Worker explicitly maps `/` to `/index.html`, avoiding the prior redirect loop.
- Static header rules now live at `public/_headers` in the same directory as the deployed public assets; `cloudflare/_headers` remains the source copy.
- The active Worker uses the native `ASSETS` binding; the old GitHub Raw fallback remains removed.

## Beta UI and account recovery — 2026-12-22
- Account choice screen now has a working return-to-login action and retains the separate create-another-account action when an account is signed in.
- A new account may start fresh only if that account has no cloud workspace. Previous device data is archived before the active local workspace is cleared.
- Fresh-start replaces the learning iframe and waits for the new learning document to load; it refuses to mark the workspace ready if the frame remains empty.
- Gateway vertical whitespace and mobile dimensions were tightened; the gateway and legacy learning app use Manrope + Space Grotesk.
- Dashboard layout was tightened and made responsive; shortcuts include profile/progress, community, Music Studio and the existing developer appreciation view. Subtle entrance/hover animations respect `prefers-reduced-motion`.
- Browser fixtures for fresh-start seed only the top-level gateway, avoiding re-seeding old device data into the learning iframe during the test.

## CI and acceptance status
- CI run #280 passed all steps after the root redirect-loop fix on version 35, including live staging, recovery, discovery, quiz and brand/privacy checks.
- CI run #281 passed all steps after version 38 restored the source-controlled `_headers` module.
- CI run #288 for commit `548069d4d46cab8dd2fe72a65e0e64aacd5a1ea4` passed all steps on Worker version 39.
- CI run #293 for commit `bee76e97dff9aae324faec3d1bf2c3f4b12f2165` passed all steps on Worker version 40: local browser E2E (4/4), live staging endpoints, workspace recovery, discovery/curriculum navigation, verified quiz, and brand/privacy/game/media checks.
- CI run #338 on Worker v48 passed every pipeline stage after the account recovery, dashboard UI, static MIME and response-header fixes.
- CI run #331 confirmed local browser E2E passes, including the fresh-account/old-device-data scenario, but the pre-v46 live staging check failed because the static response did not include `X-Content-Type-Options`.
- Worker v46 changed routing and applies the security headers in the Worker response wrapper. CI run #334 then showed the root route still lacked a browser-readable content type.
- Worker v47 added an explicit HTML MIME fallback for `/`, but CI #336 showed the same missing MIME type on `/legacy/index.html`.
- Worker v48 now infers MIME types by extension across static assets.
- CI run #338 on commit `44ce2d11600e7eb11d2ca6c661da212f26a7b0f9` passed all steps against Worker v48: local browser E2E (including fresh signup and old-device archive), live staging routes and security headers, online adapter/recovery, embedded learning app, discovery/curriculum navigation, verified quiz, and brand/privacy/game/media checks.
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
