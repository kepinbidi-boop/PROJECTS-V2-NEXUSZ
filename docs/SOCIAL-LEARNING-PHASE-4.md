# Phase 4 — Social Learning, Realtime, and Public-Launch Gates

Status: **design approved for implementation planning; not yet live**  
Target branch: `nexus-tav-v3-online`  
Product: Pembelajaran AI  
Owner credit: Narevv · YouTube: Winaxa

This document defines the next product phase. It is not a claim that the features below are already implemented. Database changes must first be tested on an isolated Supabase development/staging database; do not apply this draft directly to the active project.

## 1. Existing foundation and gaps

The V3 branch already has the account gateway, cloud workspace sync, server-side XP ledger, verified quiz attempts, profiles, user statistics, and an achievement data model.

The inspected active database does **not** yet contain the social-learning tables needed for:
- friend requests and accepted friendships;
- direct conversations, members, messages, blocks, or reports;
- server-authored daily learning activity;
- friend-visible realtime achievement events or online presence.

There is an existing `get_leaderboard(mode)` SECURITY DEFINER RPC. Its current return shape includes `class_name` and `user_id`; it must not be reused as the public social leaderboard without a privacy review and a new allowlisted response shape. Existing profile/stat tables currently do not expose ordinary SELECT policies, so do not weaken their RLS just to make the UI convenient.

## 2. Product shape

### A. Friend identity and requests
- Give each account a stable, randomly generated friend tag, formatted for example as `@narevv#7K4M9Q`. The example is illustrative, not a reserved tag.
- Add friends using an exact tag lookup, not public directory browsing.
- Return only a minimal profile card: chosen display name, optional avatar, and friend tag. Never return email, date of birth, exact location, student number, or class/attendance information.
- Users can accept, decline, cancel, remove a friend, block, and report.
- Requests are rate-limited; tags are not enumerable through prefix search.
- Default profile visibility and friend-request settings must be privacy-protective.

### B. Discussion and messaging
- First release: text-only one-to-one chat between accepted friends.
- No public inbox, anonymous stranger messages, file uploads, voice calls, or image sharing in the first release.
- Add report-message, block-user, mute, and delete-conversation controls before enabling messages.
- Apply server-side message length limits, rate limits, abuse logging, and clear retention/deletion rules.
- Group study rooms can follow only after moderation and reporting workflows have been tested.

### C. Realtime
- Supabase Realtime Presence is for ephemeral online state visible only to approved friends; do not store a public visit history or expose a precise last-seen timeline.
- Use private authorized channels. Do not use public channels for private messages, presence, friend relationships, or achievement activity.
- Broadcast/database-change payloads must contain only the minimum information required by the current recipient.
- The parent account gateway remains the owner of the Supabase client. The learning iframe must use a strict request/response `postMessage` bridge with origin, source-window, schema, request-ID, and authenticated-user checks. Do not pass access tokens into the iframe or rely on browser storage for social records.

Supabase currently recommends Broadcast for scalable event delivery, Presence for slow-changing online state, and private-channel authorization through RLS. See:
- https://supabase.com/docs/guides/realtime/subscribing-to-database-changes
- https://supabase.com/docs/guides/realtime/presence
- https://supabase.com/docs/guides/realtime/authorization

### D. Achievements and streaks
- Achievements must be awarded by server-validated events, never by a client-submitted badge or XP total.
- Realtime achievement notifications should be visible to the account owner and, only where explicitly enabled, accepted friends.
- A learning streak should come from an idempotent, server-recorded learning event, not merely page loads, tab opens, or a timer running in the background.
- Use a clear day boundary (default Asia/Jakarta, with an explicit user time-zone setting if international use is added).
- Avoid dark patterns: no repeated nagging, countdown pressure, punishment messages, or reward loops designed to force daily visits.
- Provide a rest/grace policy so a missed day does not shame users or make the product feel compulsory.

### E. Leaderboards — measure learning, not surveillance
Do **not** create a public ranking of raw page visits, logins, time-on-site, or “most often online”. Those are weak proxies for learning and create unnecessary behavioral tracking.

Proposed adult/eligible-user categories, subject to legal review and opt-in:
1. **XP belajar** — only server-verified XP;
2. **Konsistensi belajar** — aggregate verified learning days, not raw website visits;
3. **Penguasaan materi** — server-verified assessment results with a minimum sample size and a transparent scoring window;
4. **Achievement** — server-awarded milestones.

Do not display a “paling pintar” identity label. Use neutral metric names such as “Penguasaan materi tertinggi”, show the scoring period and sample threshold, and make participation opt-in. Avoid individual behavioral profiling/ranking for child accounts unless a qualified legal/privacy review confirms the design and obligations. The product must not imply that XP, time online, or a quiz snapshot measures a person's overall intelligence.

## 3. Backend design proposal

Proposed schema (subject to migration review):
- `profiles`: add a random friend tag and explicit privacy/visibility settings; keep sensitive account fields private.
- `friendships`: one canonical row per user pair with pending/accepted/declined state and the initiating user.
- `user_blocks`: directional block records; block must prevent new requests and messages in either direction.
- `conversations`, `conversation_members`, `messages`: one-to-one chat in the first release; membership is the authorization boundary.
- `message_reports`: report reason, message reference, reporter, status, and moderator handling metadata.
- `learning_daily_activity`: one server-authored row per user per local learning date, created only by validated learning events.
- Existing `achievements` and `user_achievements`: retain as the catalogue and awards ledger; add explicit visibility rules rather than making the tables public.

Required RPC contracts:
- `lookup_friend_by_tag(tag)`
- `request_friend(tag)`
- `respond_friend_request(request_id, decision)`
- `remove_friend(friend_id)`
- `block_user(user_id)` / `unblock_user(user_id)`
- `create_direct_conversation(friend_id)`
- `send_chat_message(conversation_id, body)`
- `report_message(message_id, reason)`
- `get_community_overview()`
- `get_social_leaderboard(category, period)`

Security requirements:
- RLS enabled on every new table.
- No direct client write access to messages, XP, streaks, or achievements; use narrowly scoped RPCs.
- Every SECURITY DEFINER function must use a fixed empty/restricted `search_path`, schema-qualified object names, validate `auth.uid()`, and have explicit EXECUTE grants.
- A user can read a message only if they are a current conversation member and are not blocked under the product's block rules.
- A profile lookup returns a minimal DTO; no arbitrary profile table access.
- Rate-limit tag lookups, friend requests, messages, and reports server-side.
- Use idempotency keys for actions that may be retried.
- Add automated tests for cross-user reads, unauthorized writes, channel subscription access, block enforcement, spam limits, and duplicate events.

## 4. Child safety and privacy are launch blockers

Pembelajaran AI is designed for learners and may be used by people under 18. Before enabling social features or opening broad public registration, the operator must complete a qualified review of applicable Indonesian requirements.

Relevant primary sources:
- PP No. 17 Tahun 2025 (Tata Kelola Penyelenggaraan Sistem Elektronik dalam Pelindungan Anak): https://jdih.komdigi.go.id/produk_hukum/unduh/id/965/t/peraturan%2Bpemerintah%2Bnomor%2B17%2Btahun%2B2025
- UU No. 27 Tahun 2022 (Pelindungan Data Pribadi): https://jdih.komdigi.go.id/produk_hukum/view/id/832/t/crc32/

Implementation checklist:
- age-verification and parent/guardian-consent process where required;
- a documented child-data protection impact assessment and feature risk assessment;
- high-privacy defaults, with no public profile, friend discovery, presence, or leaderboard by default for child accounts;
- clear child- and parent-readable privacy information and contact route;
- reporting, blocking, escalation, account/data deletion, and breach response procedures;
- no precise geolocation collection and no hidden behavioral tracking;
- assess whether individual rankings, streak analytics, and personalization could constitute prohibited profiling of children; do not activate them for child accounts until reviewed;
- advertising and monetization must remain secondary to child protection and must not be used to circumvent privacy defaults.

This checklist is product/security planning, not legal advice or a declaration of regulatory compliance.

## 5. Delivery order and release gates

1. **Legal/privacy foundation:** age handling, guardian consent, data-flow inventory, retention schedule, child-impact assessment, abuse/reporting process.
2. **Database staging:** reconcile the existing migration drift, create an isolated Supabase development database, apply social schema there, and test RLS/RPCs. Never test new DDL against the current active project.
3. **Profile and friend tags:** generate tags, exact lookup, requests, accepted-friend list, remove/block.
4. **Realtime presence and notifications:** private channels, friend-only visibility, connection cleanup, reconnect tests.
5. **Text chat and moderation:** 1:1 messages, abuse controls, reporting, retention/deletion tests.
6. **Verified achievements and streaks:** server-created daily events and idempotent awards.
7. **Optional learning leaderboards:** opt-in, aggregate, verified metrics; exclude raw visit counts and child profiling.
8. **Public launch:** custom SMTP, leaked-password protection, redirect allowlist, migration reconciliation, static asset hosting (not GitHub Raw proxy), custom domain, production backups/rollback, and full real-account browser tests.

## 6. Definition of done

The phase is not ready to ship until:
- two independent test accounts can find each other by exact tag, request/accept friendship, and remove/block;
- non-friends cannot read or send messages;
- authorized friends receive realtime updates without receiving unrelated messages or private profile fields;
- a blocked user loses the ability to initiate contact and cannot bypass the block through a new conversation;
- users cannot forge XP, streaks, mastery results, or achievements through browser state or direct API calls;
- the same event cannot award duplicate XP, streak days, or achievements;
- users can report abuse and request deletion of their data;
- privacy defaults and any parental-consent gates are verified in real browser flows;
- all automated tests pass on an isolated staging database and a staging Worker.

**Current release stance:** the existing V3 learning workspace can continue to be tested in staging. Social features, public leaderboards, child accounts, and monetization remain disabled until their respective gates pass.
