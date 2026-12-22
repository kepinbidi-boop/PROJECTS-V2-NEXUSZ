# Nexus TAV V3 Online — Implementation Plan

## Implemented in staging
- Separate V3 branch; V2.1 remains preserved.
- Original V2 learning app copied to `public/legacy/index.html`; legacy source screens/content remain unchanged.
- Online gateway with signup/login, local/cloud data choice, sync status, cloud export/restore and a same-origin V2 iframe.
- Supabase Auth + PostgreSQL tables for user workspace and XP ledger; RLS, registered-user checks, optimistic revisions, idempotent XP RPC.
- Cloud backup export uses version + SHA-256 checksum; restore validates file and snapshots local+cloud before overwriting. XP in imported JSON is never replayed.
- V2 XP events are now passed with explicit, allowlisted activity messages; manual LocalStorage XP edits no longer become server awards. Legacy imported XP remains visible as personal balance but is excluded from competitive leaderboard totals.
- Total XP reads use a database aggregate, and backup exports page through the full XP ledger instead of assuming the first REST page contains all events.
- Cloudflare Worker staging URL: https://nexus-tav-v3.nexus-tav-online.workers.dev/.
- Browser smoke tests passed: HTTP 200, Supabase JS loaded, legacy iframe complete, V2 dashboard rendered, unauthenticated XP RPC denied.
- GitHub Actions V3 CI passed for the most recent code commit before docs-only additions.

## Actual V2 gamification behavior
- V2 `addXP` receives +8 for practice >=80%, +4 for 50–79%, +1 below 50%.
- V2 badges are derived from synced study inputs (time, opened subjects, answers, notes, favorites, quiz attempts, scores, streak/login count, game stats). They are not yet separate server-issued achievements.
- Profile photo is local; therefore the profile-photo badge is device-local.
- XP migration from V2 is recorded once; existing cloud XP cannot be replaced by local JSON.
- XP event bridge is idempotent and capped, but activity reasons can be imitated by a modified client. Not anti-cheat.

## Remaining release gates
1. Configure Supabase Auth Site URL and Redirect URL allowlist for staging and later production.
2. Configure a custom SMTP provider; default Supabase SMTP only sends to pre-authorized organization-team addresses.
3. Validate genuine signup/confirmation/login with a user-controlled test account.
4. Verify multi-device sync, conflict handling, offline retry, cloud export/restore and V2 import round-trip.
5. Move staging from pinned GitHub Raw proxy to Workers Static Assets.
6. Add server-issued quiz attempts before claiming tamper-resistant XP; consider an achievement ledger.
7. Migrate IndexedDB music and profile photo using explicit backup/restore.
8. Final browser E2E, Supabase security review, restore and rollback verification.
