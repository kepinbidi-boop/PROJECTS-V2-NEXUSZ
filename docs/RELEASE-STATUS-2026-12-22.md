# Pembelajaran AI V3 — Implementation Status (2026-12-22)

## Free-first approach
- No paid Supabase database branch created.
- Community data persists in Cloudflare D1 `pembelajaran-ai-social-free`.
- No paid AI API, chat service, media storage or custom domain added.
- Staging remains isolated from main/production learning content. Existing Supabase Auth and verified quiz backend are reused without new tables.

## Implemented in `nexus-tav-v3-online`
- Email/password gateway, password recovery UI, local/cloud workspace choice, cloud export/restore, and the legacy V2 learning iframe.
- Revision-checked workspace save and conflict pause; Supabase Realtime listener for cross-device workspace updates.
- Owner-scoped RLS for workspace and XP reads; workspace table added to the Supabase Realtime publication.
- Friend tags, opt-in exact lookup, friend requests/accept/decline/cancel/remove, friend-only approximate presence, text-only direct chat, rate limits, block and report. Community remains beta and must not be opened publicly before child-safety and moderation gates are completed.
- Opt-in friends-only XP board; XP sourced from the authenticated Supabase RPC.
- Search enhancement for local curriculum content and on-demand Wikimedia image discovery; YouTube search shortcut uses official YouTube results/player rather than downloading audio.
- Expanded semester materials, TAV Fase E enrichment and component encyclopedia.
- Profile progress, achievements, study metrics and backup/export.
- Music URL handler supports HTTPS direct audio and official YouTube embed; local audio remains in IndexedDB.
- Privacy, terms, about, editorial and release-planning documentation.

## Staging state — 2026-12-22 09:30 UTC
- URL: https://nexus-tav-v3.nexus-tav-online.workers.dev/
- Community: https://nexus-tav-v3.nexus-tav-online.workers.dev/community.html
- Worker: `nexus-tav-v3`
- Latest deployment: `9b0ce415-0696-4d42-8b13-7f353234bb3c`, serving 100% traffic.
- Native Workers Static Assets bundle is attached (`has_assets: true`).
- Nine core files are served natively: gateway index, online CSS/config/core/bridge/discovery, legacy learning app, learning enhancements, and favicon.
- D1 `COMMUNITY_DB` and static asset `ASSETS` bindings are both present.
- Legal/community HTML/CSS/JS routes still use the pinned GitHub Raw fallback. Finish their asset migration before production.
- Static asset config has CSP, nosniff, referrer policy, frame protection and noindex headers; `/api/community/*` is Worker-first.
- Supabase SMTP/redirect configuration and real-account sign-in have not yet been accepted.

## CI and acceptance status
- Previous V3 online CI run `51020195383` completed successfully.
- Current static-asset deployment CI run `51022633153` was in progress at the last check; do not mark this deployment E2E-accepted until it finishes.
- Real signup/login, two-device realtime sync, offline retry, backup restore, and Android WebView playback still require controlled acceptance tests.

## Remaining launch blockers
1. Complete live staging endpoint and browser E2E checks for the current asset deployment.
2. Configure custom SMTP and Supabase Site URL/Redirect URLs; then test with two user-controlled accounts.
3. Enable leaked-password protection and review SECURITY DEFINER RPC grants/search paths.
4. Move remaining legal/community pages off GitHub Raw fallback; package the complete site into Static Assets.
5. Complete child/guardian consent, privacy impact assessment, moderation, reporting, retention and deletion workflows before social features or public registration for minors.
6. Audit course content and quiz keys with teacher/source review; Semester 2 branch order is enrichment, not official school ATP.
7. Verify local audio and YouTube playback on Android browser/WebView with user gesture and file permissions.
8. Keep community discoverability, presence, messaging and XP sharing opt-in; do not introduce public visit-count, IQ/"smartest" ranking, or child profiling.
