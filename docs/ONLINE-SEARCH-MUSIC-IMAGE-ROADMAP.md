# Online Search, Music & Reference Images — V3 Next Stage
Updated: 2026-12-22
Target branch: `nexus-tav-v3-online`
Status: development implementation; staging deployment and mobile acceptance tests are separate gates.

## Goals
- Add real user-triggered online discovery without requiring a paid AI API.
- Keep learning content searchable locally even when offline.
- Use official YouTube player/search rather than extracting or downloading copyrighted audio.
- Make reference images topic-specific, source-linked, and license-aware.
- Avoid sending user/account/course progress data to third-party search providers.

## Implemented in branch
- `public/online-discovery.js` enhances Music Studio with a YouTube search shortcut. User searches on YouTube, chooses a result, and pastes the official URL into the existing URL-player flow/library.
- The same script adds an on-demand Wikimedia Commons image lookup on each existing visual-reference card. It requests images only after the learner clicks; it displays thumbnail, file name, source page, and reported license label.
- Errors and no-result states are visible; a manual Commons search fallback is provided.
- Existing internal lesson-specific generated visual remains the no-network fallback.
- No audio is downloaded, extracted, proxied, or played outside official embed/player rules. YouTube Music has no public general-purpose API for arbitrary song discovery/playback; use YouTube search + official player instead of promising a YT Music catalog API.

## Research notes
- YouTube IFrame Player API supports embedding a video/playlist and player controls; browser autoplay may be blocked and should not be assumed. References: Google Developers IFrame player docs and player parameters.
- YouTube Data API search requires a Google API project/key and has quota constraints; search.list has a distinct quota bucket. This phase avoids exposing a key or making the feature depend on API quota.
- YouTube terms permit use of its embeddable player but prohibit unauthorized downloading/altering/redistributing content. Official player remains the compliant path.
- Wikimedia Commons API supports search and image metadata; result license labels are only an initial cue. Users must open the source page and verify exact license/attribution, especially before reuse or commercial publication.
- Cloudflare Workers Free currently includes 100,000 requests/day; D1 Free has 5M rows read/day, 100k rows written/day and 5 GB aggregate storage. These are ceilings, not guaranteed production capacity; high-traffic chat/search must use indexes, caching, limits, and graceful degradation.
- Supabase Free includes 500 MB DB, 1 GB storage, 5 GB egress and may pause projects after inactivity. It is fine for MVP/testing but a production service needs monitoring, backups, uptime expectations, and a migration plan.

## Online-critical architecture / priority
1. **P0 Authentication & ownership:** validate every online request with Supabase JWT server-side; derive account ID from token; never trust user_id supplied by client. RLS for user-owned workspace, profile, bookmarks and quiz history.
2. **P0 Cloud workspace sync:** version/revision checks, conflict state that pauses writes rather than silently overwriting, offline queue, retry with backoff, visible synced/pending/error status, export backup and restore validation.
3. **P0 Data safety:** startup fail-closed on corrupt cloud data; keep recoverable local snapshot; migration adapter; IndexedDB journal and tests for interrupted save, quota error, stale revision and reset.
4. **P1 Content/search:** local index first (subject, lesson, keywords, examples, quiz concepts); online official source search only as explicit user action; results identify source, curriculum phase and verification date. Do not index random SEO pages as trusted lesson facts.
5. **P1 Images:** topic query based on lesson title + keywords; online Commons results user-triggered; visible license/source; local SVG diagram remains instant/offline; cache small thumbnails with user consent and size cap.
6. **P1 Music:** local IndexedDB audio, direct HTTPS audio where permitted, YouTube official embed, external open fallback; YouTube search is discovery only. Persist playlist URLs/metadata, not media bytes from YouTube.
7. **P1 Social:** friend-only presence and chat; report/block/rate limits; no public sensitive profile or location; online state is approximate heartbeat, not realtime guarantee.
8. **P2 Observability & ops:** structured logs without secrets/messages, request IDs, Worker logs/traces, API health check, quota monitoring, backup cadence, staging smoke tests.

## Added in next-stage branch update\n- A same-origin search UI was added around the learning iframe. The gateway validates the message origin and source, returns up to 30 title/summary/keyword matches, and the UI escapes rendered text. Queries stay in the website; no external search provider receives account or progress data.\n- This is a client-side content search across the legacy curriculum state, not an Internet-wide search engine. Search-result navigation bridge is currently a request hook; verify actual deep-link opening in browser E2E before claiming one-click lesson navigation.\n\n## Acceptance tests before staging/live claims
- Music search opens official YouTube results on mobile; chosen URL is validated; embedded player handles autoplay blocked/unsupported cases; user can save/remove URL tracks; local audio still works.
- Reference search only runs after click, returns Commons images with working source links and license labels, handles no-result/offline, does not replace the internal lesson illustration.
- Search matches subject title, lesson title, keywords and body; supports Indonesian case/diacritic tolerance; no XSS from result text; empty/no-match/slow network states.
- Online session tested with two separate accounts: signup/login/logout, cloud load, change/save, refresh, second-device sync, stale revision conflict, offline/reconnect, backup restore, account ownership.
- Android WebView/content://: verify OAuth redirects, iframe player, file picker, local audio playback, viewport/keyboard and focus; document browser-specific limitations.
- Confirm CI, staging deployment SHA, and manual smoke test evidence independently. Code in branch is not automatically deployed.
