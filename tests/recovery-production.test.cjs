const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

const html = fs.readFileSync('index.html', 'utf8');
const script = [...html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)].map(m => m[1]).at(-1);
assert.ok(script, 'production script exists');
const appStart = script.indexOf('const app = {');
const appEndMarker = "\n            };\n\n            document.addEventListener('DOMContentLoaded'";
const appEnd = script.indexOf(appEndMarker, appStart);
assert.ok(appStart >= 0 && appEnd > appStart, 'production app object boundaries found');
const helpersStart = script.lastIndexOf('const STORAGE_KEY', appStart);
const helpers = script.slice(helpersStart, appStart);
const appLiteral = script.slice(appStart + 'const app = '.length, appEnd + '\n            };'.length);

const KEY = 'nexus_tav_ultra_detail_v2';
function baseState() {
  return {
    user: { name: 'Original learner' },
    stats: { totalStudySeconds: 900, todayStudySeconds: 50, focusSessions: 1, todayDate: '2026-12-21', goalMinutes: 30, firstLoginAt: null, lastLoginDate: null, bestScore: 0, bestSubject: '', quizAttempts: 0, streak: 1, totalLogins: 1, xp: 17 },
    profile: { photo: null }, progress: { math: 42 }, notes: {}, practiceAnswers: {}, practiceReviews: {},
    gameState: null, favorites: [], studyLog: [], summaries: [], lessonDone: {},
    summaryDraft: { title: '', text: '', result: '' }, gameStats: { played: 0, bestScore: 0 },
    musicObjectUrl: null, musicFileName: 'song.mp3', musicLibraryId: 'music-1', musicUrl: '', musicMode: 'library', musicYoutubePlaying: false
  };
}

function makeIndexedDB({ failOpen = false, failWrite = false, failRead = false, abortWrite = false } = {}) {
  const records = new Map();
  let writes = 0;
  const db = {
    objectStoreNames: { contains: name => name === 'transactions' },
    close() {},
    transaction(storeName, mode) {
      let writeValue;
      const tx = {
        error: null,
        objectStore() {
          return {
            put(value) { writeValue = value; writes++; return {}; },
            get(id) {
              const req = {};
              queueMicrotask(() => {
                if (failRead) { req.error = new Error('mock IDB read-back failure'); req.onerror?.(); }
                else { req.result = records.get(id) || null; req.onsuccess?.(); }
              });
              return req;
            }
          };
        }
      };
      queueMicrotask(() => {
        if (mode === 'readwrite') {
          if (abortWrite) { tx.error = new Error('mock IDB abort'); tx.onabort?.(); return; }
          if (failWrite) { tx.error = new Error('mock IDB write failure'); tx.onerror?.(); return; }
          if (writeValue) records.set(writeValue.id, structuredClone(writeValue));
        }
        tx.oncomplete?.();
      });
      return tx;
    }
  };
  return {
    records,
    writes: () => writes,
    factory: {
      open() {
        const req = {};
        queueMicrotask(() => {
          if (failOpen) { req.error = new Error('mock IDB open failure'); req.onerror?.(); }
          else { req.result = db; req.onsuccess?.(); }
        });
        return req;
      }
    }
  };
}

function harness({ active = baseState(), idb = {}, confirmValue = true, quotaWriteAt = 0, failLocalRead = false } = {}) {
  let raw = active === null ? null : JSON.stringify(active);
  let setCalls = 0;
  const localStorage = {
    getItem(k) { if (failLocalRead) throw new Error('mock LocalStorage read failure'); return k === KEY ? raw : null; },
    setItem(k, value) {
      if (k !== KEY) return;
      setCalls++;
      if (quotaWriteAt && setCalls === quotaWriteAt) throw new Error('mock LocalStorage quota/write failure');
      raw = String(value);
    },
    removeItem(k) { if (k === KEY) raw = null; }
  };
  const indexed = makeIndexedDB(idb);
  const context = {
    localStorage, indexedDB: indexed.factory, window: { indexedDB: indexed.factory },
    confirm: () => confirmValue,
    Blob, URL: { createObjectURL: () => 'blob:mock', revokeObjectURL() {} },
    document: { getElementById: () => null, createElement: () => ({ click() {} }), body: { appendChild() {} } },
    location: { reload() {} }, setTimeout: () => 1, clearTimeout() {},
    console: { error() {}, warn() {}, log() {} },
    Date, Math, JSON, Array, Object, String, Number, Boolean, RegExp, Map, Set, Promise, Error, structuredClone
  };
  const app = vm.runInNewContext('(function(){ ' + helpers + '; return ' + appLiteral + '; })()', context);
  app.toast = () => {};
  app.render = () => {};
  return {
    app, indexed, get raw() { return raw; }, setCalls: () => setCalls,
    setRaw(value) { raw = value; }
  };
}

const currentState = baseState();
currentState.user = { name: 'Restored learner' };
currentState.stats.xp = 99;
currentState.progress.math = 91;
const currentBackup = {
  app: 'Nexus TAV', version: '2026.12', backupVersion: 1,
  exportedAt: '2026-12-21T00:00:00.000Z', storageKey: KEY, state: currentState
};
const fileOf = value => {
  const raw = typeof value === 'string' ? value : JSON.stringify(value);
  return { size: Buffer.byteLength(raw), text: async () => raw };
};

test('extracts and evaluates the actual app object from index.html', () => {
  assert.equal(typeof harness().app.importLearningData, 'function');
  assert.equal(typeof harness().app.exportLearningData, 'function');
  assert.equal(typeof harness().app.load, 'function');
});

test('baseline production importLearningData restores valid current backup without a journal', async () => {
  const h = harness();
  await h.app.importLearningData(fileOf(currentBackup));
  assert.equal(JSON.parse(h.raw).stats.xp, 99);
  assert.equal(h.app.state.progress.math, 91);
  assert.equal(h.indexed.records.has('active-transaction'), false, 'baseline importer does not use IndexedDB journaling');
});

test('production importLearningData rejects invalid JSON without modifying active data', async () => {
  const h = harness();
  const before = h.raw;
  await h.app.importLearningData(fileOf('{invalid'));
  assert.equal(h.raw, before);
});

test('production import rejects incomplete backup instead of inheriting omitted active fields', async () => {
  const h = harness();
  const before = h.raw;
  const partial = { ...currentBackup, state: { stats: { xp: 1 }, progress: {} } };
  await h.app.importLearningData(fileOf(partial));
  assert.equal(h.raw, before, 'incomplete backup must not overwrite existing state');
  assert.equal(h.app.state.stats.xp, 0, 'app state remains untouched before import');
});

test('production import rejects negative XP and invalid study counters', async () => {
  for (const key of ['xp', 'totalStudySeconds', 'todayStudySeconds', 'focusSessions', 'goalMinutes', 'bestScore', 'quizAttempts', 'streak', 'totalLogins']) {
    const h = harness();
    const bad = structuredClone(currentBackup);
    bad.state.stats[key] = -1;
    const before = h.raw;
    await h.app.importLearningData(fileOf(bad));
    assert.equal(h.raw, before, 'negative ' + key + ' must be rejected');
  }
});

test('production importLearningData rejects unsupported backup version without modifying active data', async () => {
  const h = harness();
  const before = h.raw;
  await h.app.importLearningData(fileOf({ ...currentBackup, backupVersion: 88 }));
  assert.equal(h.raw, before);
});

test('production importLearningData respects user cancellation', async () => {
  const h = harness({ confirmValue: false });
  const before = h.raw;
  await h.app.importLearningData(fileOf(currentBackup));
  assert.equal(h.raw, before);
});

test('production importLearningData with LocalStorage quota error leaves state object uncommitted', async () => {
  const h = harness({ quotaWriteAt: 1 });
  const before = h.raw;
  await h.app.importLearningData(fileOf(currentBackup));
  assert.equal(h.raw, before);
});

test('BLOCKED: production safeReset and its music-preservation behavior are not implemented', { skip: 'The current production app object has no safeReset() method; do not count this as passing.' }, async () => {
  const h = harness();
  h.indexed.records.set('music-1', { id: 'music-1', name: 'music.mp3', blob: 'fixture' });
  await h.app.safeReset();
  assert.ok(h.indexed.records.has('music-1'));
});

test('production load keeps malformed JSON raw bytes unchanged', () => {
  const h = harness();
  h.setRaw('{malformed');
  h.app.load();
  assert.equal(h.raw, '{malformed');
});

test('init fails closed after malformed load before normalizing or saving state', () => {
  const body = script.slice(appStart, appEnd);
  assert.match(body, /if\s*\(\s*this\.load\(\)\s*===\s*false\s*\)/);
  const guardStart = body.indexOf('if (this.load() === false)');
  const guardEnd = body.indexOf('if (!this.state.practiceAnswers)', guardStart);
  assert.ok(guardStart >= 0 && guardEnd > guardStart, 'failure guard precedes normal startup');
  const failurePath = body.slice(guardStart, guardEnd);
  assert.match(failurePath, /return false;/);
  assert.doesNotMatch(failurePath, /this\.save\(\)|this\.attach\(\)|this\.startSession\(\)|this\.showApp\(\)/);
});

test('reset and restore abort if current-state backup export fails', () => {
  const body = script.slice(appStart, appEnd);
  const resetStart = body.indexOf("getElementById('resetLearningDataBtn')");
  const resetEnd = body.indexOf("const profileLogoutBtn", resetStart);
  const reset = body.slice(resetStart, resetEnd);
  assert.ok(reset.includes('if(this.exportLearningData()!==true)'), 'reset must require successful backup');
  assert.ok(reset.includes('return;'), 'reset must abort on backup failure');
  const importStart = body.indexOf('async importLearningData(file)');
  const importEnd = body.indexOf('showLogin()', importStart);
  const importer = body.slice(importStart, importEnd);
  assert.ok(importer.includes("if(this.exportLearningData()!==true)throw new Error"), 'restore must abort if pre-restore backup fails');
});

test('raw recovery export reads and downloads exact persisted bytes, not app state', () => {
  const body = script.slice(appStart, appEnd);
  const methodStart = body.indexOf('                exportRawRecovery() {');
  const methodEnd = body.indexOf('async importLearningData(file)', methodStart);
  assert.ok(methodStart >= 0 && methodEnd > methodStart, 'raw recovery export method exists');
  const method = body.slice(methodStart, methodEnd);
  assert.ok(method.includes('localStorage.getItem(STORAGE_KEY)'), 'export must read raw storage');
  assert.ok(method.includes('new Blob([raw]'), 'export must use exact raw value');
  assert.ok(method.includes('a.download=\x60nexus-tav-recovery-raw-'), 'download should be labeled as raw recovery');
  assert.ok(!method.includes('JSON.stringify(this.state)'), 'export must not serialize default/in-memory state');
});

test('reset handler currently exports then removes active key: destructive baseline detector', () => {
  const handler = script.slice(script.indexOf("document.getElementById('resetLearningDataBtn')"), script.indexOf("const profileLogoutBtn", script.indexOf("document.getElementById('resetLearningDataBtn')")));
  assert.match(handler, /this\.exportLearningData\(\)/);
  assert.match(handler, /localStorage\.removeItem\(STORAGE_KEY\)/);
});

test('baseline importer accepts a partial backup and inherits omitted active fields', async () => {
  const h = harness();
  h.app.state.profile.photo = 'data:image/png;base64,old-profile';
  h.app.state.notes.kept = 'old active note';
  const partial = { app: 'Nexus TAV', backupVersion: 1, state: { stats: { xp: 31 }, progress: {} } };
  await h.app.importLearningData(fileOf(partial));
  assert.equal(h.app.state.profile.photo, 'data:image/png;base64,old-profile');
  assert.equal(h.app.state.notes.kept, 'old active note');
});

test('production importer rejects negative XP instead of committing invalid state', async () => {
  const h = harness();
  const before = h.raw;
  const invalid = structuredClone(currentBackup);
  invalid.state.stats.xp = -700;
  await h.app.importLearningData(fileOf(invalid));
  assert.equal(h.raw, before);
  assert.equal(h.app.state.stats.xp, 0);
});

test('baseline importer rejects legacy 2026.08 export instead of migrating it', async () => {
  const h = harness();
  const before = h.raw;
  const legacy = { app: 'Nexus TAV', version: '2026.08', user: { name: 'Legacy' }, stats: { xp: 10 }, progress: {}, favorites: [], notes: {}, summaries: [], studyLog: [] };
  await h.app.importLearningData(fileOf(legacy));
  assert.equal(h.raw, before);
});

test('BLOCKED: transaction journal, startup rollback, and duplicate recovery are absent', { skip: 'The current production source has no recovery journal or startup recovery methods.' }, () => {
  const body = script.slice(appStart, appEnd);
  assert.match(body, /commitStorageTransaction/);
  assert.match(body, /recoverInterruptedTransaction/);
});

test('BLOCKED: rollback and finalization failure injection is unavailable in production', { skip: 'No production transaction/rollback layer exists to exercise.' }, () => {
  const body = script.slice(appStart, appEnd);
  assert.match(body, /rollback_required/);
});

test('BLOCKED: actual IndexedDB transaction abort/recovery cannot be tested through current importer', { skip: 'Baseline importLearningData does not access IndexedDB.' }, async () => {
  const h = harness({ idb: { failWrite: true, abortWrite: true } });
  await h.app.importLearningData(fileOf(currentBackup));
  assert.equal(h.indexed.records.has('active-transaction'), true);
});


test('failed startup exposes recovery controls on the actual login view', () => {
  const initStart = script.indexOf('                init() {', appStart);
  const guardStart = script.indexOf('if (this.load() === false)', initStart);
  const guardEnd = script.indexOf('if (!this.state.practiceAnswers)', guardStart);
  const guard = script.slice(guardStart, guardEnd);
  assert.match(guard, /getElementById\('loginView'\)/);
  assert.match(guard, /getElementById\('appView'\)/);
  assert.match(guard, /startupRawRecoveryExport/);
  assert.match(guard, /startupBackupImportInput/);
  assert.match(guard, /this\.exportRawRecovery\(\)/);
  assert.match(guard, /this\.importLearningData\(file\)/);
  assert.match(guard, /loginForm\.classList\.add\('hidden'\)/);
});

test('raw recovery export reports success and failed-load restore requires raw export first', () => {
  const body = script.slice(appStart, appEnd);
  const rawStart = body.indexOf('exportRawRecovery()');
  const rawEnd = body.indexOf('async importLearningData(file)', rawStart);
  const rawMethod = body.slice(rawStart, rawEnd);
  assert.match(rawMethod, /return true/);
  assert.match(rawMethod, /return false/);
  const importStart = body.indexOf('async importLearningData(file)');
  const importEnd = body.indexOf('showLogin()', importStart);
  const importer = body.slice(importStart, importEnd);
  assert.match(importer, /if\(this\.loadFailed\).*?this\.exportRawRecovery\(\)!==true/s);
});


test('production importer rejects invalid state container types before restore', async () => {
  const invalidStates = [
    { ...currentState, user: 'not-an-object' },
    { ...currentState, gameState: [] },
    { ...currentState, gameStats: null }
  ];
  for (const state of invalidStates) {
    const h = harness();
    const before = h.raw;
    await h.app.importLearningData(fileOf({ ...currentBackup, state }));
    assert.equal(h.raw, before, 'invalid state types must not replace active storage');
  }
});


test('profile photo rendering only accepts safe image data URLs', () => {
  const h = harness();
  h.app.state.profile.photo = '"><img src=x onerror=alert(1)>';
  assert.equal(h.app.profilePhotoSrc(), null);
  h.app.state.profile.photo = 'https://example.invalid/tracker.png';
  assert.equal(h.app.profilePhotoSrc(), null);
  h.app.state.profile.photo = 'data:image/png;base64,Zm9v';
  assert.equal(h.app.profilePhotoSrc(), 'data:image/png;base64,Zm9v');
  assert.doesNotMatch(script, /src="\$\{this\.state\.profile\.photo\}"/);
});

test('profile photo upload rejects unsupported formats and oversized files', async () => {
  const h = harness();
  await assert.rejects(h.app.fileToDataURL({ type: 'image/svg+xml', size: 100 }), /Gunakan gambar PNG/);
  await assert.rejects(h.app.fileToDataURL({ type: 'image/png', size: 2 * 1024 * 1024 + 1 }), /maksimal 2 MB/);
});
