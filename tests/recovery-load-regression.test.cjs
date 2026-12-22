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
assert.ok(helpersStart >= 0, 'production storage helpers found');
const helpers = script.slice(helpersStart, appStart);
const appLiteral = script.slice(appStart + 'const app = '.length, appEnd + '\n            };'.length);
const KEY = 'nexus_tav_ultra_detail_v2';

function state() {
  return {
    user: { name: 'Existing user' },
    stats: { xp: 25, todayDate: '2026-12-21', todayStudySeconds: 10 },
    profile: {}, progress: { math: 5 }, notes: {}, favorites: [], studyLog: [],
    summaries: [], lessonDone: {}, practiceAnswers: {}, practiceReviews: {},
    gameState: null, gameStats: {}, musicLibraryId: 'music-1'
  };
}

function harness({ raw = JSON.stringify(state()), failRead = false } = {}) {
  const localStorage = {
    getItem(key) { if (failRead) throw new Error('simulated storage read error'); return key === KEY ? raw : null; },
    setItem() { throw new Error('save should be blocked after load failure'); }, removeItem() {}
  };
  const context = {
    localStorage, indexedDB: { open() { throw new Error('not needed'); } }, window: {},
    document: { getElementById: () => null }, confirm: () => true,
    console: { error() {}, warn() {}, log() {} }, Date, Math, JSON, Array, Object,
    String, Number, Boolean, RegExp, Map, Set, Promise, Error
  };
  const app = vm.runInNewContext('(function(){ ' + helpers + '; return ' + appLiteral + '; })()', context);
  app.toast = () => {};
  app.render = () => {};
  return app;
}

test('load reads valid saved state into the production app', () => {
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

test('malformed load returns false and sets loadFailed guard', () => {
  const app = harness({ raw: '{broken-json' });
  assert.equal(app.load(), false, 'load failure must be explicit for startup gating');
  assert.equal(app.loadFailed, true);
});

test('save is blocked after failed load and does not overwrite malformed raw data', () => {
  let raw = '{broken-json';
  let writes = 0;
  const localStorage = {
    getItem() { return raw; },
    setItem(key, value) { writes++; raw = String(value); },
    removeItem() { raw = null; }
  };
  const context = {
    localStorage, indexedDB: { open() { throw new Error('not needed'); } }, window: {},
    document: { getElementById: () => null }, confirm: () => true,
    console: { error() {}, warn() {}, log() {} }, Date, Math, JSON, Array, Object,
    String, Number, Boolean, RegExp, Map, Set, Promise, Error
  };
  const app = vm.runInNewContext('(function(){ ' + helpers + '; return ' + appLiteral + '; })()', context);
  app.toast = () => {};
  assert.equal(app.load(), false);
  assert.equal(app.save(), false);
  assert.equal(writes, 0, 'save must not call LocalStorage setItem after failed load');
  assert.equal(raw, '{broken-json', 'malformed persisted bytes must remain untouched');
});

test('production init fails closed after load error', () => {
  const initIndex = script.indexOf('                init() {', appStart);
  assert.ok(initIndex > appStart, 'app init method found');
  const initEnd = script.indexOf('if (!this.state.practiceAnswers)', initIndex);
  const initBody = script.slice(initIndex, initEnd);
  assert.ok(initBody.includes('if (this.load() === false)'), 'init must stop when loading fails');
  assert.ok(initBody.includes('return false;'), 'failed load must exit before app startup');
});


test('load fails closed for invalid nested persisted-state container shapes', () => {
  const invalidCases = [
    ['stats', null], ['profile', []], ['progress', null], ['notes', []],
    ['practiceAnswers', null], ['practiceReviews', []], ['lessonDone', null],
    ['summaryDraft', null], ['favorites', {}], ['studyLog', {}], ['summaries', {}],
    ['user', 'not-an-object'], ['gameState', []], ['gameStats', null]
  ];
  for (const [field, value] of invalidCases) {
    const raw = JSON.stringify({ ...state(), [field]: value });
    const app = harness({ raw });
    assert.equal(app.load(), false, field + ' must fail closed');
    assert.equal(app.loadFailed, true, field + ' must enable the save guard');
  }
});

test('load rejects invalid numeric counters instead of accepting corrupted statistics', () => {
  for (const [field, value] of [['xp', '25'], ['totalStudySeconds', -5], ['quizAttempts', NaN]]) {
    const saved = { ...state(), stats: { ...state().stats, [field]: value } };
    const app = harness({ raw: JSON.stringify(saved) });
    assert.equal(app.load(), false, field + ' must be rejected');
    assert.equal(app.loadFailed, true);
  }
});

test('load keeps backward-compatible partial state and default values', () => {
  const app = harness();
  assert.equal(app.load(), true);
  assert.equal(app.state.user.name, 'Existing user');
  assert.equal(app.state.stats.goalMinutes, 30, 'missing legacy fields retain defaults');
});
