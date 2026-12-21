const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

const html = fs.readFileSync('index.html', 'utf8');
const script = [...html.matchAll(/<script\\b[^>]*>([\\s\\S]*?)<\\/script>/gi)].map(m => m[1]).at(-1);
assert.ok(script, 'production script exists');
const appStart = script.indexOf('const app = {');
const appEnd = script.indexOf("\\n            };\\n\\n            document.addEventListener('DOMContentLoaded'", appStart);
assert.ok(appStart >= 0 && appEnd > appStart, 'production app object boundaries found');
const helpersStart = script.lastIndexOf('const STORAGE_KEY', appStart);
const helpers = script.slice(helpersStart, appStart);
const appLiteral = script.slice(appStart + 'const app = '.length, appEnd + '\\n            };'.length);
const KEY = 'nexus_tav_ultra_detail_v2';

function state() {
  return { user: { name: 'Existing user' }, stats: { xp: 25, todayDate: '2026-12-21', todayStudySeconds: 10 }, profile: {}, progress: { math: 5 }, notes: {}, favorites: [], studyLog: [], summaries: [], lessonDone: {}, practiceAnswers: {}, practiceReviews: {}, gameState: null, gameStats: {}, musicLibraryId: 'music-1' };
}

function harness({ raw = JSON.stringify(state()), failRead = false } = {}) {
  const localStorage = {
    getItem(key) { if (failRead) throw new Error('simulated storage read error'); return key === KEY ? raw : null; },
    setItem() {}, removeItem() {}
  };
  const context = {
    localStorage, indexedDB: { open() { throw new Error('not needed'); } }, window: {},
    document: { getElementById: () => null }, confirm: () => true,
    console: { error() {}, warn() {}, log() {} }, Date, Math, JSON, Array, Object, String, Number, Boolean, RegExp, Map, Set, Promise, Error
  };
  const app = vm.runInNewContext('(function(){ ' + helpers + '; return ' + appLiteral + '; })()', context);
  app.toast = () => {};
  app.render = () => {};
  return app;
}

test('load reads valid saved state into the app', () => {
  const app = harness();
  app.load();
  assert.equal(app.state.user.name, 'Existing user');
  assert.equal(app.state.stats.xp, 25);
});

test('load catches malformed JSON and preserves current in-memory state', () => {
  const app = harness({ raw: '{broken-json' });
  const before = app.state.stats.xp;
  app.load();
  assert.equal(app.state.stats.xp, before);
});

test('load catches invalid root JSON shape and preserves current in-memory state', () => {
  const app = harness({ raw: 'null' });
  const before = app.state.stats.xp;
  app.load();
  assert.equal(app.state.stats.xp, before);
});

test('load catches LocalStorage read failure and preserves current in-memory state', () => {
  const app = harness({ failRead: true });
  const before = app.state.stats.xp;
  app.load();
  assert.equal(app.state.stats.xp, before);
});

test('FAIL-CLOSED GAP: current load() does not return an explicit failure signal', () => {
  const app = harness({ raw: '{broken-json' });
  assert.notEqual(app.load(), false, 'current production load catches error but does not return false; init cannot reliably gate startup');
});
