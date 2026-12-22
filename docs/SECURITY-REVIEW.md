# Nexus TAV V3 — Security Review

**Review date:** 22 December 2026  
**Branch:** `nexus-tav-v3-online`  
**Scope:** Supabase RPC execution, exposed-table grants, RLS policies, and the V3 browser auth entry point.

## Database observations

The live project was inspected directly on 22 December 2026.

- `get_leaderboard`, `import_legacy_workspace`, and `save_user_workspace` remain `SECURITY DEFINER`, use an empty `search_path`, and are executable by `authenticated`. The former browser-facing `award_learning_xp` function is now revoked from `public`, `anon`, and `authenticated`; only `service_role` retains execution.
- Direct execute checks returned **false** for `anon` and `PUBLIC` on all four XP/workspace/leaderboard routines. Only `get_leaderboard`, `import_legacy_workspace`, and `save_user_workspace` return **true** for `authenticated`; the XP award routine is now **false** for `authenticated` and callable only by `service_role`.
- The three remaining browser-facing privileged functions check `auth.uid()` and reject anonymous Auth users. Workspace routines scope records to that identity and validate payload type and size. The retired XP award routine retains its allowlisted reason and idempotency checks but is now callable only by `service_role`; student XP is awarded through the verified quiz completion transaction. The leaderboard uses fixed branches rather than dynamic SQL.
- Five tables flagged by the Supabase advisor (`profiles`, `user_stats`, `achievements`, `user_achievements`, `leaderboard_events`) have RLS enabled and no policies. The role-grant audit showed **service_role only** on those tables; neither `anon` nor `authenticated` has direct table privileges. This is deliberate: profile and leaderboard reads are mediated by the controlled RPC, not direct table access.
- `user_workspaces` and `xp_events` grant `SELECT` to `authenticated`, with owner-scoped RLS policies. Authenticated clients do not have direct insert, update, or delete grants; writes go through validated RPCs.

## Advisor findings and disposition

The latest advisor snapshot (22 December 2026) reports three `authenticated_security_definer_function_executable` warnings for `get_leaderboard`, `import_legacy_workspace`, and `save_user_workspace`. It also reports seven informational `rls_enabled_no_policy` findings: the original five closed tables plus the two new protected quiz tables. A separate WARN reports that Auth leaked-password protection is disabled.

The three warnings are real and should remain visible until the API architecture changes. They are not being hidden by broad grants or weakened policies. The current RPCs are intentionally authenticated API endpoints, but privileged functions still carry additional review burden because they run with their owner's database privileges.

The seven no-policy informational findings are intentional under the current access model: all seven tables are granted only to `service_role`, not to `anon` or `authenticated`. Adding permissive policies merely to silence the advisor would widen access and would be the wrong fix.

Leaked-password protection is a separate Auth configuration warning. The connected project tools do not expose mutation of this Auth setting; enable it in Supabase Dashboard under Authentication password-security settings before public signup.

## Known security limitation

Cloud quiz XP now follows a server-validated attempt flow. The browser receives a question snapshot without the correct option, submits one choice per question, and receives correctness and explanations only after submission. The completion transaction locks the attempt, validates one-time submission and expiry, checks the protected answer key, applies the XP tier, and writes the XP ledger. The old browser-callable award RPC is no longer executable by student sessions.

The active cloud bank now contains 52 newly authored questions across 13 subjects, stored directly in Supabase and not committed to the public repository. The Edge Function reads only active rows and returns prompts/options; correct indices and explanations are released only after server-side completion. The previous 52 questions copied from V2 `APP_DATA` have been marked inactive in the database. Their keys remain visible in the public legacy V2 source and Git history because local mode still uses that legacy bank, but those inactive rows are not used by the cloud quiz route.

The replacement bank is freshly authored against the subject topic scope already present in the application. It has not yet been reviewed by the relevant subject teachers or cross-checked against current official teaching modules; treat it as a first private draft, not an exam-ready question set. XP is awarded only once per subject per UTC day; repeat attempts remain available for practice and explanation review but award no additional XP. A user can still earn from other subjects, within the overall daily XP and attempt caps.

Server-side scoring now protects the active cloud bank from direct browser answer-key access, but content quality and real-account acceptance remain open. Real-user start/submit, online/offline, and multi-device behavior still needs testing before production.

## Required before production

1. Have the 52 private questions reviewed by the relevant teachers against the official current modules; revise ambiguous items and add more questions before competitive release. Keep all answer keys and private question-bank payloads out of the public repository and browser assets.
2. Retain the database advisory-lock admission check for the 20 daily attempt limit and include it in release regression tests.
3. Re-review the remaining three privileged RPCs and their grants. Do not switch them to `SECURITY INVOKER` blindly; the current browser role intentionally lacks direct write privileges on the underlying tables.
4. Complete SMTP setup and test real email confirmation and password recovery with a non-owner test account.
5. Execute the SQL transaction suites recorded below after every schema change.
6. Complete real-account, multi-device, online/offline end-to-end tests, including a full verified quiz attempt.
7. Migrate the staging Worker from the GitHub Raw proxy to Workers Static Assets before production.

## Database regression tests

The following database transaction suites were executed against the project on 22 December 2026. Each used synthetic users inside a transaction and ended with `ROLLBACK`; follow-up queries confirmed zero synthetic users, workspace rows, XP rows, and quiz attempts remained.

- `nexus_verified_quiz.test.sql`: **6/6 passed** — server score, repeat-submit idempotency, one award per subject/day, different-subject awards, browser execute denial, and atomic 20-attempt cap.
- `nexus_xp_integrity.test.sql`: **4/4 passed** — imported XP remains in the personal balance but stays outside verified ranking and cannot be granted through the retired browser RPC.
- `nexus_online_transaction.test.sql`: **10/10 passed** — one-time import, XP stripping, stale revision rejection, direct-write denial, cross-user isolation, and anonymous-user denial.

This document records a point-in-time review. Re-run Supabase security advisors after every database change.
