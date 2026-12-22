# Private Cloud Quiz Bank — Nexus TAV V3

## Current state

- Active cloud questions: 52, across 13 subjects (4 questions per subject).
- Subjects: `ppkn`, `bindo`, `binggris`, `mtk`, `sejarah`, `pabp`, `informatika`, `pipas`, `k3lh`, `dle`, `alatukur`, `psav`, and `mikro`.
- The old 52-question V2 mirror is inactive in `public.verified_quiz_questions`. Its answer keys remain in the public legacy V2 source for local mode only.
- The active V3 bank was authored directly into Supabase. Its prompts, options, correct indices, and explanations were not committed to the public Git repository.
- Supabase records the one-off seed operation as migration version `20261222012957`, name `private_authored_quiz_bank`. The question payload is intentionally absent from this public repository. A new Supabase project restored from this public branch alone will not recreate the 52 active questions; restore from a protected Supabase backup or re-author/re-enter a private bank through a privileged administrative workflow.
- The new bank is a first draft. It has not yet been reviewed by subject teachers or fully checked against current official teaching modules.

## Runtime contract

The browser must never read `public.verified_quiz_questions` directly. The table grants SELECT only to `service_role`; `anon` and `authenticated` have no table access. Students obtain questions through the `verified-quiz` Edge Function. The function selects only `id,prompt,options`, creates a server attempt, and returns shuffled options without the answer index. The completion function checks the stored answer key and only then returns answer review and XP.

## Rules for maintaining the bank

1. Do not add answer indices, complete option sets, private explanations, or private seed payloads to public HTML, browser JavaScript, public SQL migrations, CI logs, or Git history.
2. Add or update private bank rows only through a privileged Supabase operation. Keep the SQL payload in a protected administrative workflow, not in this public repository.
3. Preserve unique `(subject_id, prompt)` records. Set replaced rows to `active = false`; do not delete rows that may be referenced by historical attempts.
4. Have a subject teacher review each question for one defensible correct answer, plausible distractors, appropriate difficulty, clear language, and alignment with current modules.
5. After changes, verify active counts by subject and execute:
   - `supabase/tests/nexus_verified_quiz.test.sql`
   - `supabase/tests/nexus_xp_integrity.test.sql`
   - `supabase/tests/nexus_online_transaction.test.sql`
6. Check Supabase security advisors and confirm browser roles cannot read the bank or execute the privileged completion functions.

## XP and attempt limits

XP is awarded at most once per subject per UTC day and no more than 25 XP events per user per UTC day. A user may retake a quiz for practice and answer review, but repeat attempts for the same subject do not award additional XP. A user may start at most 20 quiz attempts per UTC day. The daily attempt admission is serialized by a per-user database advisory lock.

These protections limit replay and simple farming; they do not establish invulnerability to every form of cheating. Do not treat XP as a high-stakes academic record until the new bank has been reviewed and the real-account flow has passed acceptance testing.
