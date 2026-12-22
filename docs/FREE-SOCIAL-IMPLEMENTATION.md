# Pembelajaran AI — Free Community MVP

## Cost decision
- No paid Supabase database branch is used.
- Community persistence uses Cloudflare D1 database `pembelajaran-ai-social-free`.
- Current schema size after setup: approximately 110 KB; no chat/user rows seeded.
- Cloudflare Workers Free currently includes 100,000 requests/day. D1 Free currently includes 5 million rows read/day, 100,000 rows written/day, and 5 GB total account storage. Daily quotas can reject queries after the limit; re-check current Cloudflare pricing/limits before public launch.
- No paid AI API, paid realtime service, paid mail service, or custom domain is required for this beta.

## Staging deployment
- Worker: `nexus-tav-v3`
- URL: https://nexus-tav-v3.nexus-tav-online.workers.dev/
- D1 binding: `COMMUNITY_DB`
- D1 ID: `30368397-1189-440e-a6b6-615ee6470b8b`
- Presence migration: `cloudflare/migrations/0003_friend_presence.sql`
- Friend-only verified XP sharing: `cloudflare/migrations/0004_friend_verified_xp.sql`
- Schema SQL: `cloudflare/migrations/0001_community.sql`
- Follow-up migration: `cloudflare/migrations/0002_social_conversation_rate_limit.sql`
- API source: `cloudflare/worker-v3-social.js`
- Community UI: `public/community.html`, `public/community.css`, `public/community.js`

## Current features
- Private-by-default friend tag; random stable tag is generated on first authenticated visit.
- Exact tag lookup is possible only when user voluntarily enables discoverability.
- Friend requests, accept/decline, cancel pending outgoing requests, remove accepted friends, friend list and private one-to-one text chat.
- Chat access requires a valid Supabase Auth bearer token and accepted conversation membership.
- Friend-only online status uses a throttled D1 heartbeat (write at most once per 120 seconds per account); status expires after 5 minutes without a heartbeat.
- Message length capped at 500 characters; server rate limit 20/minute.
- Friend-request rate limit 5/minute.
- Optional friends-only XP leaderboard. XP is fetched from the authenticated Supabase `get_user_xp_total` RPC, cached in D1, and shown only if both the account owner and accepted friends explicitly opt in.
- Server-derived XP milestones (100, 500, 1,000, 5,000 XP) are shown as achievement markers; they are learning points, not IQ or overall ability rankings.
- Verified quiz streak summary source added to `supabase/functions/verified-quiz/index.ts` (`action: summary`) and wired through the strict iframe gateway message bridge. This function version is in the development branch; it is not deployed to the active Supabase project yet.
- Block and report endpoints.
- Removing a friend revokes both conversation memberships, so neither former friend can read or send further messages. Existing conversation/message records remain stored; a user-facing deletion/retention workflow is still required.
- No stranger inbox, public profiles, file/image/audio sharing, public visit ranking or public “smartest” label.
- Friend-only online status is based on an authenticated heartbeat, with one combined friends/heartbeat refresh every three minutes and a five-minute active window. It is approximate presence, not a WebSocket or second-by-second guarantee.
- Chat messages refresh every 15 seconds while a conversation is open; this is polling, not WebSocket/Realtime Presence.
- Chat messages refresh every 15 seconds while a conversation is open; this is polling, not WebSocket/Realtime Presence.

## Important safety and release limits
- Staging only; Worker currently uses pinned GitHub Raw assets. Replace with Workers Static Assets before production.
- Public community link is a beta entry. Users must first sign in to Pembelajaran AI.
- Friend tag discoverability is opt-in. Don't share the tag publicly if you only want known friends to add you.
- Chat is text-only and has block/report controls, but no staffed moderation queue, guardian-consent verification, retention/deletion workflow, or formal child-data impact review is implemented.
- The report endpoint records a report; it does not automatically review, hide, or delete abusive content. Do not treat this as sufficient moderation for a public child-facing service. Therefore don't market this as a fully child-safe public social network and don't open it to public minors until these controls and applicable Indonesian child/data privacy requirements are reviewed.
- No server-authoritative learning streak or leaderboard is included in this first free community API. Do not treat login, page visits or client timers as verified learning.
- Existing Supabase account/workspace/XP backend is kept intact; no active Supabase schema change was made.

## Acceptance tests
- CI checks Worker and community JavaScript syntax.
- Staging smoke test verifies community HTML/CSS/JS routes.
- Staging API test verifies requests without a Supabase bearer token are rejected with HTTP 401.
- Still required: authenticated two-account friend request/accept/cancel/remove/chat/presence test, block/report workflow, rate limit test, SQL schema review, child privacy review and production hosting migration.
