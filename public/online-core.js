(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  if (root) root.NexusOnlineCore = api;
})(typeof window !== "undefined" ? window : globalThis, function () {
  "use strict";
  const LEGACY_STORAGE_KEY = "nexus_tav_ultra_detail_v2";
  const MAX_WORKSPACE_BYTES = 1500000;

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

  function xpAwardsForDelta(delta) {
    if (!Number.isSafeInteger(delta) || delta < 0 || delta > 40) {
      throw new Error("Perubahan XP lokal berada di luar batas sinkronisasi.");
    }
    const awards = [];
    let remaining = delta;
    const values = [
      ["practice_correct", 8],
      ["practice_partial", 4],
      ["practice_attempt", 1]
    ];
    for (const [reason, points] of values) {
      while (remaining >= points) {
        awards.push(reason);
        remaining -= points;
      }
    }
    if (remaining !== 0) throw new Error("Perubahan XP tidak dapat dipetakan ke aktivitas yang dikenal.");
    return awards;
  }

  function hasMeaningfulLegacyData(state) {
    if (!state || typeof state !== "object") return false;
    return Boolean(
      state.user ||
      Number(state.stats?.xp) > 0 ||
      Object.keys(state.progress || {}).length ||
      Object.keys(state.lessonDone || {}).length ||
      Object.keys(state.notes || {}).length ||
      (state.studyLog || []).length
    );
  }

  return Object.freeze({
    LEGACY_STORAGE_KEY,
    MAX_WORKSPACE_BYTES,
    parseLegacyState,
    sanitizeForCloud,
    mergeForDevice,
    xpAwardsForDelta,
    hasMeaningfulLegacyData
  });
});
