const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

const legacy = fs.readFileSync('public/legacy/index.html', 'utf8');
const scripts = [...legacy.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)].map(match => match[1]);
const script = scripts.at(-1);

assert.ok(script, 'legacy learning application script exists');
const appStart = script.indexOf('const app = {');
assert.ok(appStart >= 0, 'legacy app object exists');

test('corrupt-state recovery targets the actual V3 login and app elements', () => {
  assert.match(legacy, /id="loginView"/);
  assert.match(legacy, /id="appView"/);

  const initStart = script.indexOf('                async init() {', appStart);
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
  const initStart = script.indexOf('                async init() {', appStart);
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


test('startup recovery dynamically reveals safe controls and wires export/import actions', async () => {
  const initStart = script.indexOf('                async init() {', appStart);
  const attachStart = script.indexOf('                attach() {', initStart);
  assert.ok(initStart >= 0 && attachStart > initStart, 'production init method can be isolated');
  const initMethod = script.slice(initStart, attachStart).trim();

  const makeClassList = initiallyHidden => {
    let hidden = initiallyHidden === true;
    return {
      add(value) { if (value === 'hidden') hidden = true; },
      remove(value) { if (value === 'hidden') hidden = false; },
      contains(value) { return value === 'hidden' && hidden; }
    };
  };
  let recoveryPanel;
  let clickHandler;
  let changeHandler;
  const loginForm = { classList: makeClassList(false) };
  const loginCard = { appended: [], appendChild(node) { this.appended.push(node); } };
  const loginPanel = {
    classList: makeClassList(true),
    querySelector(selector) {
      if (selector === '#loginForm') return loginForm;
      if (selector === '#storageRecoveryPanel') return null;
      if (selector === '.glass') return loginCard;
      return null;
    }
  };
  const appPanel = { classList: makeClassList(false) };
  const exportButton = {
    addEventListener(type, listener) { if (type === 'click') clickHandler = listener; }
  };
  const importInput = {
    addEventListener(type, listener) { if (type === 'change') changeHandler = listener; }
  };
  const document = {
    getElementById(id) {
      return {
        loginView: loginPanel,
        appView: appPanel,
        startupRawRecoveryExport: exportButton,
        startupBackupImportInput: importInput
      }[id] || null;
    },
    createElement(tag) {
      assert.equal(tag, 'section');
      recoveryPanel = { id: '', className: '', innerHTML: '', remove() {} };
      return recoveryPanel;
    }
  };
  const methods = vm.runInNewContext('({' + initMethod + '})', { document, console });
  let rawExportCalls = 0;
  const importedFiles = [];
  const app = Object.assign(methods, {
    load() { return false; },
    exportRawRecovery() { rawExportCalls++; return true; },
    async importLearningData(file) { importedFiles.push(file); }
  });

  assert.equal(await app.init(), false, 'failed load stops normal application startup');
  assert.equal(loginPanel.classList.contains('hidden'), false, 'login view remains visible');
  assert.equal(appPanel.classList.contains('hidden'), true, 'learning app is hidden');
  assert.equal(loginForm.classList.contains('hidden'), true, 'normal login is disabled');
  assert.equal(loginCard.appended[0], recoveryPanel, 'recovery panel is attached to the login card');
  assert.ok(recoveryPanel.innerHTML.includes('startupRawRecoveryExport'));
  assert.ok(recoveryPanel.innerHTML.includes('startupBackupImportInput'));
  assert.equal(typeof clickHandler, 'function');
  assert.equal(typeof changeHandler, 'function');

  clickHandler();
  assert.equal(rawExportCalls, 1, 'export button invokes raw data export');

  const file = { name: 'restore.json' };
  const event = { target: { files: [file], value: 'restore.json' } };
  changeHandler(event);
  await Promise.resolve();
  assert.deepEqual(importedFiles, [file], 'file input passes the selected backup to the importer');
  assert.equal(event.target.value, '', 'file input resets so the same backup can be selected again');
});
