const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

const html = fs.readFileSync('public/legacy/index.html', 'utf8');
const script = [...html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)].map(m => m[1]).at(-1);
assert.ok(script, 'production script exists');
const appStart = script.indexOf('const app = {');
const appEndMarker = "\n            };\n\n            window.__NEXUS_ONLINE_AUTHENTICATED__";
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

function makeIndexedDB({ failOpen = false, failWrite = false, failRead = false, abortWrite = false, failDeleteOnce = false } = {}) {
  const records = new Map();
  let writes = 0;
  let deleteFailuresRemaining = failDeleteOnce ? 1 : 0;
  const db = {
    objectStoreNames: { contains: name => name === 'transactions' },
    close() {},
    transaction(storeName, mode) {
      let writeValue;
      let deleteId;
      const tx = {
        error: null,
        objectStore() {
          return {
            put(value) { writeValue = value; writes++; return {}; },
            delete(id) { deleteId = id; writes++; return {}; },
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
          if (deleteId && deleteFailuresRemaining > 0) {
            deleteFailuresRemaining--;
            tx.error = new Error('mock IDB journal cleanup failure');
            tx.onerror?.();
            return;
          }
          if (deleteId) records.delete(deleteId);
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

test('production importLearningData commits valid backup through an IndexedDB journal', async () => {
  const h = harness();
  await h.app.importLearningData(fileOf(currentBackup));
  assert.equal(JSON.parse(h.raw).stats.xp, 99);
  assert.equal(h.app.state.progress.math, 91);
  assert.equal(h.indexed.records.has('active-learning-state'), false, 'successful commit removes the recovery journal');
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

test('production safeReset commits a reset while preserving music-library records', async () => {
  const h = harness();
  h.indexed.records.set('music-1', { id: 'music-1', name: 'music.mp3', blob: 'fixture' });
  h.app.exportLearningData = () => true;
  const reset = await h.app.safeReset();
  assert.equal(reset, true);
  assert.equal(h.raw, null, 'reset clears only active learning state');
  assert.ok(h.indexed.records.has('music-1'), 'music library data remains untouched');
  assert.equal(h.indexed.records.has('active-learning-state'), false, 'successful reset removes its journal');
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
  const resetStart = body.indexOf('async safeReset()');
  const resetEnd = body.indexOf('async init()', resetStart);
  const reset = body.slice(resetStart, resetEnd);
  assert.ok(reset.includes('this.exportLearningData() !== true'), 'reset must require successful backup');
  assert.ok(reset.includes("this.commitLearningStateTransaction(null, 'reset')"), 'reset must use the transaction journal');
  const resetHandlerStart = body.indexOf("getElementById('resetLearningDataBtn')");
  const resetHandlerEnd = body.indexOf('const profileLogoutBtn', resetHandlerStart);
  assert.match(body.slice(resetHandlerStart, resetHandlerEnd), /this\.safeReset\(\)/, 'reset button delegates to safeReset');
  const importStart = body.indexOf('async importLearningData(file)');
  const importEnd = body.indexOf('showLogin()', importStart);
  const importer = body.slice(importStart, importEnd);
  assert.ok(importer.includes("if(this.exportLearningData()!==true)throw new Error"), 'restore must abort if pre-restore backup fails');
});

test('raw recovery export reads and downloads exact persisted bytes, not app state', () => {
  const body = script.slice(appStart, appEnd);
  const methodStart = body.indexOf('exportRawRecovery() {');
  const methodEnd = body.indexOf('async importLearningData(file)', methodStart);
  assert.ok(methodStart >= 0 && methodEnd > methodStart, 'raw recovery export method exists');
  const method = body.slice(methodStart, methodEnd);
  assert.ok(method.includes('localStorage.getItem(STORAGE_KEY)'), 'export must read raw storage');
  assert.ok(method.includes('new Blob([raw]'), 'export must use exact raw value');
  assert.ok(method.includes('anchor.download = \x60nexus-tav-recovery-raw-'), 'download should be labeled as raw recovery');
  assert.ok(!method.includes('JSON.stringify(this.state)'), 'export must not serialize default/in-memory state');
});

test('reset handler delegates destructive work to the journaled safeReset method', () => {
  const handler = script.slice(script.indexOf("document.getElementById('resetLearningDataBtn')"), script.indexOf("const profileLogoutBtn", script.indexOf("document.getElementById('resetLearningDataBtn')")));
  assert.match(handler, /this\.safeReset\(\)/);
  assert.doesNotMatch(handler, /localStorage\.removeItem\(STORAGE_KEY\)/);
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

test('production startup recovery rolls back an interrupted prepared transaction', async () => {
  const h = harness();
  const before = JSON.stringify(baseState());
  h.indexed.records.set('active-learning-state', {
    id: 'active-learning-state', version: 1, status: 'prepared',
    purpose: 'restore', beforeRaw: before, createdAt: new Date().toISOString()
  });
  h.setRaw(JSON.stringify(currentState));
  assert.equal(await h.app.recoverPendingStateTransaction(), true);
  assert.equal(h.raw, before, 'prepared transaction must restore the exact previous bytes');
  assert.equal(h.indexed.records.has('active-learning-state'), false);
});

test('production committed state is not rolled back when journal cleanup fails', async () => {
  const h = harness({ idb: { failDeleteOnce: true } });
  const next = baseState();
  next.notes = { committed: 'new state survives deferred cleanup' };
  const nextRaw = JSON.stringify(next);

  assert.equal(await h.app.commitLearningStateTransaction(nextRaw, 'restore'), true);
  assert.equal(h.raw, nextRaw, 'committed state stays active after cleanup failure');
  assert.equal(
    h.indexed.records.get('active-learning-state')?.status,
    'committed',
    'committed marker remains for startup cleanup'
  );

  assert.equal(await h.app.recoverPendingStateTransaction(), true);
  assert.equal(h.raw, nextRaw, 'startup cleanup must keep the committed state');
  assert.equal(h.indexed.records.has('active-learning-state'), false, 'startup removes the committed marker');
});

test('production startup recovery keeps committed transaction and removes its journal', async () => {
  const h = harness();
  const committed = JSON.stringify(currentState);
  h.setRaw(committed);
  h.indexed.records.set('active-learning-state', {
    id: 'active-learning-state', version: 1, status: 'committed',
    purpose: 'restore', beforeRaw: JSON.stringify(baseState()), createdAt: new Date().toISOString()
  });
  assert.equal(await h.app.recoverPendingStateTransaction(), true);
  assert.equal(h.raw, committed, 'committed transaction must remain active');
  assert.equal(h.indexed.records.has('active-learning-state'), false);
});

test('production journal write failure aborts restore before touching LocalStorage', async () => {
  const h = harness({ idb: { failWrite: true } });
  const before = h.raw;
  await h.app.importLearningData(fileOf(currentBackup));
  assert.equal(h.raw, before, 'no state change is allowed when journal persistence fails');
});

test('production startup fails closed when journal cannot be inspected', async () => {
  const h = harness({ idb: { failOpen: true } });
  assert.equal(await h.app.recoverPendingStateTransaction(), false);
  assert.equal(h.app.transactionRecoveryFailed, true);
});


test('production flushStudyTime replaces stale memory with the latest persisted cloud snapshot before pagehide save', () => {
  const h = harness();
  const latest = baseState();
  latest.notes = { cloudNote: 'restored from another browsing context' };
  latest.progress = { math: { opened: true, bestScore: 96 } };
  latest.favorites = ['math'];
  latest.stats.xp = 125;
  h.app.state.notes = { staleNote: 'must not return after cloud refresh' };
  h.app.state.progress = { staleSubject: { bestScore: 1 } };
  h.app.state.favorites = [];
  h.app.sessionStart = Date.now() - 3000;
  h.setRaw(JSON.stringify(latest));

  h.app.flushStudyTime();

  const saved = JSON.parse(h.raw);
  assert.equal(saved.notes.cloudNote, 'restored from another browsing context');
  assert.equal(saved.notes.staleNote, undefined, 'stale nested notes must not be resurrected');
  assert.equal(saved.progress.math.bestScore, 96);
  assert.equal(saved.progress.staleSubject, undefined, 'stale progress keys must not be resurrected');
  assert.deepEqual(saved.favorites, ['math']);
  assert.equal(saved.stats.xp, 125);
  assert.ok(saved.stats.totalStudySeconds >= latest.stats.totalStudySeconds);
});

test('production flushStudyTime does not overwrite malformed raw data during unload', () => {
  const h = harness();
  h.app.sessionStart = Date.now() - 3000;
  h.setRaw('{malformed-cloud-snapshot');
  h.app.flushStudyTime();
  assert.equal(h.raw, '{malformed-cloud-snapshot');
});
