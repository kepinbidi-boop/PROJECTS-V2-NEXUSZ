const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');

const legacy = fs.readFileSync('public/legacy/index.html', 'utf8');
const scripts = [...legacy.matchAll(/<script\\b[^>]*>([\\s\\S]*?)<\\/script>/gi)].map(match => match[1]);
const script = scripts.at(-1);

assert.ok(script, 'legacy learning application script exists');
const appStart = script.indexOf('const app = {');
assert.ok(appStart >= 0, 'legacy app object exists');

test('corrupt-state recovery targets the actual V3 login and app elements', () => {
  assert.match(legacy, /id="loginView"/);
  assert.match(legacy, /id="appView"/);

  const initStart = script.indexOf('                init() {', appStart);
  const guardStart = script.indexOf('if (this.load() === false)', initStart);
  const guardEnd = script.indexOf('if (!this.state.practiceAnswers)', guardStart);
  assert.ok(initStart >= 0 && guardStart > initStart && guardEnd > guardStart, 'startup guard exists');
  const guard = script.slice(guardStart, guardEnd);

  assert.match(guard, /getElementById\('loginView'\)/);
  assert.match(guard, /getElementById\('appView'\)/);
  assert.match(guard, /loginForm\.classList\.add\('hidden'\)/);
  assert.match(guard, /storageRecoveryPanel/);
  assert.match(guard, /startupRawRecoveryExport/);
  assert.match(guard, /startupBackupImportInput/);
  assert.match(guard, /this\.exportRawRecovery\(\)/);
  assert.match(guard, /this\.importLearningData\(file\)/);
  assert.doesNotMatch(guard, /getElementById\('loginScreen'\)|getElementById\('app'\)/);
});

test('recovery UI keeps the corrupted-data stop fail-closed before normal app initialization', () => {
  const initStart = script.indexOf('                init() {', appStart);
  const initBody = script.slice(initStart, script.indexOf('                attach() {', initStart));
  const failedLoadBranch = initBody.slice(
    initBody.indexOf('if (this.load() === false)'),
    initBody.indexOf('if (!this.state.practiceAnswers)')
  );
  assert.match(failedLoadBranch, /return false/);
  assert.ok(failedLoadBranch.indexOf('return false') < failedLoadBranch.length);
  assert.doesNotMatch(failedLoadBranch, /this\.attach\(\)|this\.save\(\)|this\.navigate\(/);
});

test('raw recovery export returns an explicit result and preserves the exact stored bytes', () => {
  const rawStart = script.indexOf('                exportRawRecovery() {', appStart);
  const rawEnd = script.indexOf('                async importLearningData(file)', rawStart);
  assert.ok(rawStart >= 0 && rawEnd > rawStart, 'raw recovery exporter exists');
  const method = script.slice(rawStart, rawEnd);
  assert.match(method, /localStorage\.getItem\(STORAGE_KEY\)/);
  assert.match(method, /new Blob\(\[raw\]/);
  assert.match(method, /return true/);
  assert.match(method, /return false/);
  assert.doesNotMatch(method, /JSON\.stringify\(this\.state\)/);
});

test('corrupt-state restore requires raw export; normal restore still requires a current backup', () => {
  const importStart = script.indexOf('                async importLearningData(file)', appStart);
  const importEnd = script.indexOf('                showLogin()', importStart);
  assert.ok(importStart >= 0 && importEnd > importStart, 'backup importer exists');
  const importer = script.slice(importStart, importEnd);
  assert.match(importer, /if\(this\.loadFailed\)\{if\(this\.exportRawRecovery\(\)!==true\)/);
  assert.match(importer, /else if\(this\.exportLearningData\(\)!==true\)/);
});
