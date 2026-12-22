# Nexus TAV V3 — Security Review

**Review date:** 22 December 2026  
**Branch:** `nexus-tav-v3-online`  
**Scope:** Supabase RPC execution, exposed-table grants, RLS policies, and the V3 browser auth entry point.

## Database observations

The live project was inspected directly on 22 December 2026.

- The four application RPCs `award_learning_xp`, `get_leaderboard`, `import_legacy_workspace`, and `save_user_workspace` are `SECURITY DEFINER`, use an empty `search_path`, and are executable by `authenticated`.
- Direct execute checks returned **false** for both `anon` and `PUBLIC`; **true** for `authenticated`. These four endpoints are intentionally called by the signed-in V3 client, so revoking authenticated execution without replacing the API would break cloud sync, migration, leaderboard, or XP.
- Each function checks `auth.uid()` and rejects anonymous Auth users. The workspace functions scope records to that identity and validate the payload type and size. XP reasons are allowlisted and deduplicated; daily awards are capped. The leaderboard uses fixed branches rather than dynamic SQL.
- Five tables flagged by the Supabase advisor (`profiles`, `user_stats`, `achievements`, `user_achievements`, `leaderboard_events`) have RLS enabled and no policies. The role-grant audit showed **service_role only** on those tables; neither `anon` nor `authenticated` has direct table privileges. This is deliberate: profile and leaderboard reads are mediated by the controlled RPC, not direct table access.
- `user_workspaces` and `xp_events` grant `SELECT` to `authenticated`, with owner-scoped RLS policies. Authenticated clients do not have direct insert, update, or delete grants; writes go through validated RPCs.

## Advisor findings and disposition

The advisor currently reports four `authenticated_security_definer_function_executable` warnings and five informational `rls_enabled_no_policy` findings.

The four warnings are real and should remain visible until the API architecture changes. They are not being hidden by broad grants or weakened policies. The current RPCs are intentionally authenticated API endpoints, but privileged functions still carry additional review burden because they run with their owner's database privileges.

The five no-policy informational findings are intentional under the current access model: those five tables are not directly exposed to the browser roles. Adding permissive policies merely to silence the advisor would widen access and would be the wrong fix.

## Known security limitation

The XP award endpoint still accepts one of three allowlisted activity reasons from an authenticated client. A modified client can call the RPC directly; the allowlist, idempotency key, and 25-event daily cap reduce abuse but do **not** prove that a quiz answer was correct. XP must not be treated as anti-cheat or a high-stakes academic record yet.

## Required before production

1. Replace client-originated XP awards with server-issued practice attempts and server-side answer validation, or move the operation behind a trusted Edge Function that validates the authenticated user and attempt.
2. Re-review the four privileged functions and their grants when that replacement is ready. Do not switch them to `SECURITY INVOKER` blindly; the current browser role intentionally lacks direct write privileges on the underlying tables.
3. Complete SMTP setup and test real email confirmation and password recovery with a non-owner test account.
4. Complete real-account, multi-device, online/offline end-to-end tests.
5. Migrate the staging Worker from the GitHub Raw proxy to Workers Static Assets before production.

This document records a point-in-time review. Re-run Supabase security advisors after every database change.
