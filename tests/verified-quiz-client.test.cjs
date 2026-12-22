const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');

const parent = fs.readFileSync('public/online.js', 'utf8');
const legacy = fs.readFileSync('public/legacy/index.html', 'utf8');
const edge = fs.readFileSync('supabase/functions/verified-quiz/index.ts', 'utf8');
const migration = fs.readFileSync('supabase/migrations/202612220007_verified_quiz_attempts.sql', 'utf8');
const dailyXpMigration = fs.readFileSync('supabase/migrations/202612220009_subject_daily_xp_limit.sql', 'utf8');

test('authenticated quiz starts through the server attempt endpoint', () => {
  assert.match(parent, /functions\.invoke\("verified-quiz"/);
  assert.match(parent, /action: "start", subjectId/);
  assert.match(legacy, /nexus-tav:verified-quiz-start/);
});

test('browser quiz UI does not check verified answers before submission', () => {
  assert.match(legacy, /if \(!qs\.verified && answered !== null/);
  assert.match(legacy, /Benar atau salah akan ditampilkan setelah semua jawaban diperiksa server/);
  assert.match(legacy, /nexus-tav:verified-quiz-submit/);
  assert.match(migration, /correct_option/);
  assert.match(migration, /complete_verified_quiz_attempt/);
  assert.match(edge, /select\("id,prompt,options"\)/);
  assert.doesNotMatch(edge, /correct_option/);
});

test('browser-originated legacy XP is blocked in authenticated mode', () => {
  assert.match(legacy, /__NEXUS_ONLINE_AUTHENTICATED__/);
  assert.match(legacy, /tidak menambah XP cloud/);
  assert.doesNotMatch(parent, /rpc\("award_learning_xp"/);
  assert.match(migration, /revoke all on function public\.award_learning_xp/);
});

test('protected attempt tables are not directly exposed to browser roles', () => {
  assert.match(migration, /revoke all on public\.verified_quiz_questions from public, anon, authenticated/);
  assert.match(migration, /revoke all on public\.verified_quiz_attempts from public, anon, authenticated/);
  assert.match(edge, /auth\.getUser\(token\)/);
  assert.match(edge, /user\.is_anonymous/);
});

test('verified quiz XP cannot be farmed by repeating one subject per day', () => {
  assert.match(dailyXpMigration, /prior\\.subject_id = v_attempt\\.subject_id/);
  assert.match(dailyXpMigration, /xpAlreadyEarnedForSubject/);
  assert.match(legacy, /result\\.xpAlreadyEarnedForSubject/);
  assert.match(dailyXpMigration, /pg_advisory_xact_lock/);
});
