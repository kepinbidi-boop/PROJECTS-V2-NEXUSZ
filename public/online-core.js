(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  if (root) root.NexusOnlineCore = api;
})(typeof window !== "undefined" ? window : globalThis, function () {
  "use strict";
  const LEGACY_STORAGE_KEY = "nexus_tav_ultra_detail_v2";
  const MAX_WORKSPACE_BYTES = 1500000;

  // PostgreSQL jsonb may return object keys in a different order from the
  // browser's original object. Canonical serialization prevents false conflicts.
  function stableStringify(value) {
    function sortRecursively(input) {
      if (Array.isArray(input)) return input.map(sortRecursively);
      if (input && typeof input === "object") {
        const output = {};
        for (const key of Object.keys(input).sort()) output[key] = sortRecursively(input[key]);
        return output;
      }
      return input;
    }
    return JSON.stringify(sortRecursively(value));
  }

  function isWorkspaceOwnerMismatch(localOwnerId, activeUserId) {
    const localOwner = typeof localOwnerId === "string" ? localOwnerId.trim() : "";
    const activeUser = typeof activeUserId === "string" ? activeUserId.trim() : "";
    return Boolean(localOwner && activeUser && localOwner !== activeUser);
  }

  function clone(value) {
    return JSON.parse(JSON.stringify(value));
  }

  function parseLegacyState(raw) {
    if (typeof raw !== "string" || !raw.trim()) return null;
    const value = JSON.parse(raw);
    if (!value || typeof value !== "object" || Array.isArray(value)) {
      throw new Error("Format data belajar tidak valid.");
    }
    return value;
  }

  function sanitizeForCloud(state) {
    if (!state || typeof state !== "object" || Array.isArray(state)) {
      throw new Error("State belajar harus berupa objek.");
    }
    const clean = clone(state);
    if (clean.stats && typeof clean.stats === "object") delete clean.stats.xp;
    if (clean.profile && typeof clean.profile === "object") delete clean.profile.photo;

    // Music blobs/object URLs and IndexedDB track IDs are device-local.
    for (const key of ["musicObjectUrl", "musicFileName", "musicLibraryId", "musicYoutubePlaying"]) {
      delete clean[key];
    }

    const serialized = JSON.stringify(clean);
    const bytes = typeof TextEncoder !== "undefined"
      ? new TextEncoder().encode(serialized).length
      : serialized.length * 2;
    if (bytes > MAX_WORKSPACE_BYTES) {
      throw new Error("Data belajar terlalu besar untuk sinkronisasi cloud. Ekspor cadangan dan kurangi lampiran lokal.");
    }
    return clean;
  }

  function mergeForDevice(cloudState, serverXp, localState) {
    if (!cloudState || typeof cloudState !== "object" || Array.isArray(cloudState)) {
      throw new Error("Data cloud tidak memiliki format state yang valid.");
    }
    const result = clone(cloudState);
    result.stats = result.stats && typeof result.stats === "object" ? result.stats : {};
    result.stats.xp = Number.isSafeInteger(Number(serverXp)) && Number(serverXp) >= 0 ? Number(serverXp) : 0;
    result.profile = result.profile && typeof result.profile === "object" ? result.profile : {};
    result.profile.photo = localState?.profile?.photo || null;
    result.musicObjectUrl = null;
    result.musicFileName = "";
    result.musicLibraryId = null;
    result.musicYoutubePlaying = false;
    return result;
  }

  function legacyXpReason(amount, label) {
    if (amount === 8 && label === "Latihan benar") return "practice_correct";
    if (amount === 4 && label === "Latihan sebagian benar") return "practice_partial";
    if (amount === 1 && label === "Latihan dicoba") return "practice_attempt";
    return null;
  }

  function legacyImportXp(state) {
    const raw = state?.stats?.xp ?? 0;
    const xp = Number(raw);
    if (!Number.isSafeInteger(xp) || xp < 0 || xp > 50000) {
      throw new Error("XP lama harus berupa bilangan bulat 0–50.000. Ekspor cadangan sebelum migrasi; nilai tidak dipotong otomatis.");
    }
    return xp;
  }

  function retainPendingAfterFailure(alreadyRetained, queue, failedIndex) {
    if (!Array.isArray(alreadyRetained) || !Array.isArray(queue) ||
        !Number.isInteger(failedIndex) || failedIndex < 0 || failedIndex > queue.length) {
      throw new Error("Keadaan antrean XP tidak valid.");
    }
    return [...alreadyRetained, ...queue.slice(failedIndex)];
  }

  function hasMeaningfulLegacyData(state) {
    if (!state || typeof state !== "object") return false;
    const stats = state.stats || {};
    const game = state.gameStats || {};
    return Boolean(
      state.user ||
      Number(stats.xp) > 0 ||
      Number(stats.totalStudySeconds) > 0 ||
      Number(stats.todayStudySeconds) > 0 ||
      Number(stats.quizAttempts) > 0 ||
      Number(stats.totalLogins) > 0 ||
      Object.keys(state.progress || {}).length ||
      Object.keys(state.lessonDone || {}).length ||
      Object.keys(state.notes || {}).length ||
      Object.keys(state.practiceAnswers || {}).length ||
      Object.keys(state.practiceReviews || {}).length ||
      (state.favorites || []).length ||
      (state.studyLog || []).length ||
      (state.summaries || []).length ||
      Number(game.played) > 0 ||
      Number(game.bestScore) > 0
    );
  }

  return Object.freeze({
    LEGACY_STORAGE_KEY,
    MAX_WORKSPACE_BYTES,
    stableStringify,
    isWorkspaceOwnerMismatch,
    parseLegacyState,
    sanitizeForCloud,
    mergeForDevice,
    legacyXpReason,
    legacyImportXp,
    retainPendingAfterFailure,
    hasMeaningfulLegacyData
  });
});
