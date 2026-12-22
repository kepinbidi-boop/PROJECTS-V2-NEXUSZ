const test = require('node:test');
const assert = require('node:assert/strict');
const Core = require('../public/online-core.js');

function sampleState() {
  return {
    user: { name: 'Learner', kelas: 'X TE 1', absen: '8' },
    stats: { xp: 88, totalStudySeconds: 1200, todayStudySeconds: 120, quizAttempts: 4 },
    profile: { photo: 'data:image/png;base64,LOCAL_ONLY' },
    progress: { math: { opened: true, bestScore: 90 } },
    notes: { math: 'local note' },
    lessonDone: { 'math-0': true },
    musicObjectUrl: 'blob:local',
    musicFileName: 'song.mp3',
    musicLibraryId: 'track-local-1',
    musicYoutubePlaying: true
  };
}

test('cloud sanitizer strips client XP and device-specific media references', () => {
  const state = sampleState();
  const clean = Core.sanitizeForCloud(state);
  assert.equal(clean.stats.xp, undefined);
  assert.equal(clean.profile.photo, undefined);
  assert.equal(clean.musicObjectUrl, undefined);
  assert.equal(clean.musicFileName, undefined);
  assert.equal(clean.musicLibraryId, undefined);
  assert.equal(clean.musicYoutubePlaying, undefined);
  assert.equal(clean.progress.math.bestScore, 90);
  assert.equal(clean.notes.math, 'local note');
  assert.equal(state.stats.xp, 88, 'sanitizing must not mutate local source');
});

test('cloud state restores authoritative XP while preserving this device local photo', () => {
  const merged = Core.mergeForDevice(
    { user: { name: 'Cloud learner' }, stats: { totalStudySeconds: 10 }, profile: {} },
    125,
    { profile: { photo: 'data:image/png;base64,LOCAL' } }
  );
  assert.equal(merged.stats.xp, 125);
  assert.equal(merged.profile.photo, 'data:image/png;base64,LOCAL');
  assert.equal(merged.musicLibraryId, null);
  assert.equal(merged.musicObjectUrl, null);
});

test('legacy parser rejects arrays, null, and malformed payloads', () => {
  assert.throws(() => Core.parseLegacyState('{broken'));
  assert.throws(() => Core.parseLegacyState('null'));
  assert.throws(() => Core.parseLegacyState('[]'));
  assert.equal(Core.parseLegacyState('{"user":{"name":"A"}}').user.name, 'A');
});

test('cloud serializer enforces a safe payload ceiling', () => {
  const state = { notes: { huge: 'x'.repeat(Core.MAX_WORKSPACE_BYTES) } };
  assert.throws(() => Core.sanitizeForCloud(state), /terlalu besar/i);
});

test('legacy migration only treats meaningful learning data as importable', () => {
  assert.equal(Core.hasMeaningfulLegacyData({ user: null, stats: { xp: 0 }, progress: {} }), false);
  assert.equal(Core.hasMeaningfulLegacyData({ user: { name: 'A' } }), true);
});

test('cloud sanitizer preserves progress inputs used by derived achievements', () => {
  const state = {
    stats: { xp: 12, totalStudySeconds: 7200, quizAttempts: 3, streak: 5, totalLogins: 8 },
    progress: { math: { opened: true, bestScore: 85 }, english: { opened: true, bestScore: 75 } },
    practiceAnswers: { a: 'answer one', b: 'answer two', c: 'answer three' },
    notes: { math: 'note one', english: 'note two' },
    favorites: ['math', 'english'],
    gameStats: { played: 2, bestScore: 90 }
  };
  const cloud = Core.sanitizeForCloud(state);
  assert.equal(cloud.stats.xp, undefined);
  assert.equal(cloud.stats.totalStudySeconds, 7200);
  assert.equal(cloud.stats.quizAttempts, 3);
  assert.deepEqual(cloud.progress, state.progress);
  assert.deepEqual(cloud.practiceAnswers, state.practiceAnswers);
  assert.deepEqual(cloud.notes, state.notes);
  assert.deepEqual(cloud.favorites, state.favorites);
  assert.deepEqual(cloud.gameStats, state.gameStats);
});

test('legacy XP messages accept only exact V2 activity amounts and labels', () => {
  assert.equal(Core.legacyXpReason(8, 'Latihan benar'), 'practice_correct');
  assert.equal(Core.legacyXpReason(4, 'Latihan sebagian benar'), 'practice_partial');
  assert.equal(Core.legacyXpReason(1, 'Latihan dicoba'), 'practice_attempt');
  assert.equal(Core.legacyXpReason(800, 'Latihan benar'), null);
  assert.equal(Core.legacyXpReason(8, 'manual edit'), null);
  assert.equal(Core.legacyXpReason('8', 'Latihan benar'), null);
});

test('legacy import XP rejects unsafe, negative and excessive values instead of clipping', () => {
  assert.equal(Core.legacyImportXp({ stats: { xp: 50000 } }), 50000);
  assert.equal(Core.legacyImportXp({ stats: { xp: 0 } }), 0);
  assert.throws(() => Core.legacyImportXp({ stats: { xp: 50001 } }), /tidak dipotong/i);
  assert.throws(() => Core.legacyImportXp({ stats: { xp: -1 } }), /tidak dipotong/i);
  assert.throws(() => Core.legacyImportXp({ stats: { xp: 1.5 } }), /bilangan bulat/i);
});

test('legacy states with only study time, favorites or game stats are still importable', () => {
  assert.equal(Core.hasMeaningfulLegacyData({ stats: { totalStudySeconds: 600 } }), true);
  assert.equal(Core.hasMeaningfulLegacyData({ favorites: ['math'] }), true);
  assert.equal(Core.hasMeaningfulLegacyData({ gameStats: { played: 1 } }), true);
});


test('XP retry keeps the failed event and every later queued event', () => {
  const earlierOtherAccount = [{ id: 'other-1', userId: 'user-b' }];
  const queue = [
    { id: 'done-1', userId: 'user-a' },
    { id: 'failed-1', userId: 'user-a' },
    { id: 'later-1', userId: 'user-a' },
    { id: 'other-2', userId: 'user-b' }
  ];
  const retry = Core.retainPendingAfterFailure(earlierOtherAccount, queue, 1);
  assert.deepEqual(retry.map(item => item.id), ['other-1', 'failed-1', 'later-1', 'other-2']);
});

test('XP retry helper rejects invalid queue offsets', () => {
  assert.throws(() => Core.retainPendingAfterFailure([], [], -1), /antrean/i);
  assert.throws(() => Core.retainPendingAfterFailure({}, [], 0), /antrean/i);
});


test('stable workspace serialization ignores object-key order but preserves array order', () => {
  const local = { user: { name: 'A', kelas: 'X TE 1' }, stats: { totalStudySeconds: 30 }, progress: { math: { done: true, score: 80 } } };
  const jsonbLike = { progress: { math: { score: 80, done: true } }, stats: { totalStudySeconds: 30 }, user: { kelas: 'X TE 1', name: 'A' } };
  assert.equal(Core.stableStringify(local), Core.stableStringify(jsonbLike));
  assert.notEqual(Core.stableStringify({ queue: ['a', 'b'] }), Core.stableStringify({ queue: ['b', 'a'] }));
});

test('workspace owner mismatch is detected only when both account IDs are known', () => {
  assert.equal(Core.isWorkspaceOwnerMismatch('account-old', 'account-new'), true);
  assert.equal(Core.isWorkspaceOwnerMismatch('same-account', 'same-account'), false);
  assert.equal(Core.isWorkspaceOwnerMismatch('', 'account-new'), false);
  assert.equal(Core.isWorkspaceOwnerMismatch('account-old', ''), false);
  assert.equal(Core.isWorkspaceOwnerMismatch(null, 'account-new'), false);
});
