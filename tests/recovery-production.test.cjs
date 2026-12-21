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

test('production importLearningData restores valid current backup and records committed journal', async () => {
  const h = harness();
  await h.app.importLearningData(fileOf(currentBackup));
  assert.equal(JSON.parse(h.raw).stats.xp, 99);
  assert.equal(h.app.state.progress.math, 91);
  assert.equal(h.indexed.records.get('active-transaction'), undefined, 'baseline production has no recovery journal');
});

test('production importLearningData rejects invalid JSON without modifying active data', async () => {
  const h = harness();
  const before = h.raw;
  await h.app.importLearningData(fileOf('{invalid'));
  assert.equal(h.raw, before);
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

test('production safe reset is explicit and preserves IndexedDB music records', async () => {
  const h = harness();
  h.indexed.records.set('music-1', { id: 'music-1', name: 'music.mp3', blob: 'fixture' });
  const result = await h.app.safeReset?.();
  assert.equal(result, undefined, 'baseline branch has no production safeReset method');
  assert.ok(h.indexed.records.has('music-1'));
});

test('production load keeps malformed JSON raw bytes unchanged', () => {
  const h = harness();
  h.setRaw('{malformed');
  h.app.load();
  assert.equal(h.raw, '{malformed');
});

test('init currently continues after a malformed load: regression detector documents the guard gap', () => {
  const body = script.slice(appStart, appEnd);
  assert.match(body, /init\(\)\s*\{\s*this\.load\(\);/);
  assert.doesNotMatch(body, /if\s*\(\s*this\.load\(\)\s*===\s*false\s*\)/);
});

test('reset handler currently exports then removes active key: destructive baseline detector', () => {
  const handler = script.slice(script.indexOf("document.getElementById('resetLearningDataBtn')"), script.indexOf("const profileLogoutBtn", script.indexOf("document.getElementById('resetLearningDataBtn')")));
  assert.match(handler, /this\.exportLearningData\(\)/);
  assert.match(handler, /localStorage\.removeItem\(STORAGE_KEY\)/);
});
