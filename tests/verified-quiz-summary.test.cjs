const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const edge = fs.readFileSync(path.join(process.cwd(),'supabase/functions/verified-quiz/index.ts'),'utf8');
const gateway = fs.readFileSync(path.join(process.cwd(),'public/online.js'),'utf8');
const ui = fs.readFileSync(path.join(process.cwd(),'public/learning-enhancements.js'),'utf8');
test('verified quiz summary returns only authenticated aggregate streak data',()=>{
  assert.match(edge,/body\.action === "summary"/);
  assert.match(edge,/\.eq\("user_id", user\.id\)/);
  assert.match(edge,/\.not\("submitted_at", "is", null\)/);
  assert.match(edge,/serverVerified: true/);
  assert.match(edge,/streakDays: streak/);
  assert.match(gateway,/handleVerifiedQuizSummary/);
  assert.match(gateway,/belum diaktifkan pada versi Edge Function Supabase/);
  assert.match(gateway,/nexus-tav:verified-quiz-summary/);
  assert.match(ui,/nexus-tav:verified-quiz-summary-result/);
  assert.match(ui,/serverVerifiedStreak/);
});
