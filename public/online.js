(() => {
  "use strict";

  const Core = window.NexusOnlineCore;
  const Config = window.NEXUS_ONLINE_CONFIG || {};
  const KEY = Core?.LEGACY_STORAGE_KEY || "nexus_tav_ultra_detail_v2";
  const PENDING_XP_KEY = "nexus_tav_v3_pending_xp";
  const NEW_ACCOUNT_MARKER_KEY = "nexus_tav_v3_fresh_signup_user";
  const LOCAL_OWNER_KEY = "nexus_tav_v3_workspace_owner_v1";
  const LEGACY_LOCAL_OWNER_KEY = "pembelajaran_ai_cloud_user_v1";
  const DETACHED_DEVICE_BACKUP_PREFIX = "nexus_tav_detached_device_workspace_v1_";
  const $ = (id) => document.getElementById(id);

  const authPanel = $("authPanel");
  const choicePanel = $("choicePanel");
  const appShell = $("appShell");
  const authMessage = $("authMessage");
  const choiceMessage = $("choiceMessage");
  const syncStatus = $("syncStatus");
  const syncWarning = $("syncWarning");
  let frame = $("legacyFrame");

  let client = null;
  let currentUser = null;
  let revision = 0;
  let serverXp = 0;
  let lastLocalXp = 0;
  let choiceContext = null;
  let pendingTimer = null;
  let syncChain = Promise.resolve();
  let syncPaused = false;
  let isApplyingCloud = false;
  let activeSessionBoot = false;
  let ignoredGatewayStorageEventValue = null;
  let workspaceChannel = null;
  let lastSyncedWorkspaceJson = null;
  let syncInFlight = false;
  let syncRequestedWhileBusy = false;

  function setMessage(el, message, isError = false) {
    if (!el) return;
    el.textContent = message || "";
    el.classList.toggle("error", Boolean(isError));
  }

  function setSync(message, mode = "") {
    syncStatus.textContent = message;
    syncStatus.className = "sync-status" + (mode ? " " + mode : "");
  }

  let passwordRecoveryMode = false;

  function showAuth(message = "") {
    passwordRecoveryMode = false;
    authPanel.classList.remove("hidden");
    choicePanel.classList.add("hidden");
    appShell.classList.add("hidden");
    $("gatewayFooter")?.classList.remove("hidden");
    $("authForm").classList.remove("hidden");
    $("forgotPasswordBtn").classList.remove("hidden");
    $("recoveryPanel").classList.add("hidden");
    setMessage(authMessage, message);
  }

  function showPasswordRecovery(message = "Tautan pemulihan valid. Masukkan kata sandi baru.") {
    passwordRecoveryMode = true;
    authPanel.classList.remove("hidden");
    choicePanel.classList.add("hidden");
    appShell.classList.add("hidden");
    $("gatewayFooter")?.classList.remove("hidden");
    $("authForm").classList.add("hidden");
    $("forgotPasswordBtn").classList.add("hidden");
    $("recoveryPanel").classList.remove("hidden");
    $("newPassword").value = "";
    $("confirmNewPassword").value = "";
    setMessage(authMessage, message);
  }

  function showChoice(title, description, context) {
    choiceContext = context;
    authPanel.classList.add("hidden");
    appShell.classList.add("hidden");
    $("gatewayFooter")?.classList.remove("hidden");
    choicePanel.classList.remove("hidden");
    $("choiceTitle").textContent = title;
    $("choiceDescription").textContent = description;
    setMessage(choiceMessage, "");
    $("useCloudBtn").classList.toggle("hidden", !context.hasCloud);
    $("useDeviceBtn").classList.toggle("hidden", !context.hasLocal);
    // A fresh workspace is safe only when this account has no existing cloud row.
    $("startFreshBtn")?.classList.toggle("hidden", !((context.freshAccount || context.localBelongsToAnotherAccount) && !context.hasCloud && (context.hasLocal || context.raw)));
    // Keep the explicit "create another account" action for an existing session,
    // while the separate back button remains available on every choice screen.
    $("createAnotherAccountBtn")?.classList.toggle("hidden", !currentUser);
    const backButton = $("cancelChoiceBtn");
    if (backButton) backButton.textContent = "Kembali ke login";
  }

  function showApp() {
    authPanel.classList.add("hidden");
    choicePanel.classList.add("hidden");
    $("gatewayFooter")?.classList.add("hidden");
    appShell.classList.remove("hidden");
    $("accountLabel").textContent = currentUser?.email || "Akun terhubung";
    $("cloudControls").classList.toggle("hidden", !currentUser);
  }

  function setWarning(message) {
    syncWarning.textContent = message || "";
    syncWarning.classList.toggle("hidden", !message);
  }

  function postToLegacy(message) {
    try {
      frame.contentWindow?.postMessage(message, window.location.origin);
    } catch (error) {
      console.warn("Could not message the learning frame:", error);
    }
  }

  function sendSessionMode() {
    postToLegacy({
      type: "nexus-tav:session-mode",
      authenticated: Boolean(currentUser)
    });
  }

  function sendVerifiedQuizError(type, requestId, error) {
    postToLegacy({
      type,
      requestId,
      ok: false,
      error: error instanceof Error ? error.message : "Permintaan quiz gagal."
    });
  }

  async function handleVerifiedQuizStart(requestId, subjectId) {
    try {
      if (!currentUser || !client) throw new Error("Masuk ke akun untuk memakai quiz terverifikasi.");
      if (typeof requestId !== "string" || typeof subjectId !== "string") {
        throw new Error("Permintaan quiz tidak valid.");
      }
      const { data, error } = await client.functions.invoke("verified-quiz", {
        body: { action: "start", subjectId }
      });
      if (error) throw error;
      if (!data?.ok || !data.attemptId || !Array.isArray(data.questions) || !data.questions.length) {
        throw new Error(data?.error || "Bank soal terverifikasi belum tersedia.");
      }
      postToLegacy({
        type: "nexus-tav:verified-quiz-start-result",
        requestId,
        ok: true,
        attemptId: data.attemptId,
        subjectId: data.subjectId,
        expiresAt: data.expiresAt,
        questions: data.questions
      });
    } catch (error) {
      console.error("Verified quiz start failed:", error);
      sendVerifiedQuizError("nexus-tav:verified-quiz-start-result", requestId,
        new Error(error?.message || "Gagal memulai quiz terverifikasi."));
    }
  }

  async function handleVerifiedQuizSubmit(requestId, attemptId, answers) {
    try {
      if (!currentUser || !client) throw new Error("Sesi akun tidak aktif.");
      if (typeof requestId !== "string" || typeof attemptId !== "string" || !Array.isArray(answers)) {
        throw new Error("Jawaban quiz tidak valid.");
      }
      const { data, error } = await client.functions.invoke("verified-quiz", {
        body: { action: "submit", attemptId, answers }
      });
      if (error) throw error;
      if (!data?.ok || !data.result || !Number.isSafeInteger(Number(data.result.xpTotal))) {
        throw new Error(data?.error || "Server tidak mengembalikan hasil quiz yang valid.");
      }
      serverXp = Number(data.result.xpTotal);
      lastLocalXp = serverXp;
      postToLegacy({
        type: "nexus-tav:verified-quiz-submit-result",
        requestId,
        ok: true,
        result: data.result
      });
      setSync("Hasil quiz diverifikasi", "ok");
    } catch (error) {
      console.error("Verified quiz submit failed:", error);
      sendVerifiedQuizError("nexus-tav:verified-quiz-submit-result", requestId,
        new Error(error?.message || "Gagal mengirim jawaban quiz."));
    }
  }

  async function handleVerifiedQuizSummary(requestId) {
    try {
      if (!currentUser || !client) throw new Error("Masuk ke akun untuk melihat rekap terverifikasi.");
      if (typeof requestId !== "string" || requestId.length > 100) throw new Error("Permintaan rekap tidak valid.");
      const { data, error } = await client.functions.invoke("verified-quiz", { body: { action: "summary" } });
      if (error) throw error;
      if (!data?.ok || !data.summary?.serverVerified) {
        if (data?.error === "unsupported_action") throw new Error("Rekap streak server sudah ditambahkan ke branch pengembangan, tetapi belum diaktifkan pada versi Edge Function Supabase yang sedang melayani akun. Fitur ini belum live.");
        throw new Error(data?.error || "Rekap terverifikasi belum tersedia.");
      }
      postToLegacy({ type: "nexus-tav:verified-quiz-summary-result", requestId, ok: true, summary: data.summary });
    } catch (error) {
      postToLegacy({ type: "nexus-tav:verified-quiz-summary-result", requestId, ok: false, error: error?.message || "Gagal memuat rekap terverifikasi." });
    }
  }

  function searchWorkspace(query) {
    const needle = String(query || "").normalize("NFKD").replace(/[\\u0300-\\u036f]/g, "").toLocaleLowerCase("id").trim();
    if (!needle || needle.length < 2) return [];
    const cloud = choiceContext?.cloud?.state;
    const parsed = (() => { try { return parseLocal().state; } catch { return null; } })();
    const state = parsed || cloud;
    const subjects = Array.isArray(state?.subjects) ? state.subjects : [];
    const results = [];
    for (const subject of subjects) {
      const lessons = Array.isArray(subject.lessons) ? subject.lessons : [];
      const subjectTitle = String(subject.title || subject.name || subject.id || "");
      if (subjectTitle.normalize("NFKD").replace(/[\\u0300-\\u036f]/g, "").toLocaleLowerCase("id").includes(needle)) {
        results.push({ type: "subject", id: String(subject.id || ""), title: subjectTitle, excerpt: "Mapel dan materi terkait", subjectId: String(subject.id || "") });
      }
      for (const lesson of lessons) {
        const title = String(lesson.title || lesson.name || "");
        const text = [title, lesson.summary, lesson.content, ...(Array.isArray(lesson.keywords) ? lesson.keywords : [])].filter(Boolean).join(" ");
        if (text.normalize("NFKD").replace(/[\\u0300-\\u036f]/g, "").toLocaleLowerCase("id").includes(needle)) {
          results.push({ type: "lesson", id: String(lesson.id || ""), title, excerpt: String(lesson.summary || lesson.content || "").replace(/<[^>]*>/g, "").slice(0, 220), subjectId: String(subject.id || ""), subjectTitle });
        }
        if (results.length >= 30) return results;
      }
    }
    return results;
  }

  function parseLocal() {
    const raw = localStorage.getItem(KEY);
    if (!raw) return { raw: null, state: null };
    return { raw, state: Core.parseLegacyState(raw) };
  }

  function getLocalWorkspaceOwner() {
    return localStorage.getItem(LOCAL_OWNER_KEY) || localStorage.getItem(LEGACY_LOCAL_OWNER_KEY) || "";
  }

  function markLocalWorkspaceOwner(userId = currentUser?.id) {
    if (!userId) return;
    try { localStorage.setItem(LOCAL_OWNER_KEY, String(userId)); }
    catch (error) { console.warn("Could not persist local workspace owner marker:", error); }
  }

  function archiveForeignLocalWorkspace(raw) {
    if (typeof raw !== "string" || !raw) return null;
    const stamp = Date.now();
    let archiveKey = "";
    for (let suffix = 0; suffix < 100; suffix++) {
      archiveKey = DETACHED_DEVICE_BACKUP_PREFIX + stamp + (suffix ? "_" + suffix : "");
      if (localStorage.getItem(archiveKey) === null) break;
      archiveKey = "";
    }
    if (!archiveKey) throw new Error("Nama arsip data perangkat tidak tersedia. Data lama tetap dipertahankan.");
    localStorage.setItem(archiveKey, raw);
    if (localStorage.getItem(archiveKey) !== raw) {
      try { localStorage.removeItem(archiveKey); } catch (_) {}
      throw new Error("Verifikasi arsip data perangkat gagal. Data lama tidak akan ditimpa.");
    }
    return archiveKey;
  }

  function readPending() {
    try {
      const parsed = JSON.parse(localStorage.getItem(PENDING_XP_KEY) || "[]");
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  function writePending(items) {
    localStorage.setItem(PENDING_XP_KEY, JSON.stringify(items));
  }

  function downloadJson(value, filename) {
    const blob = new Blob([JSON.stringify(value, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = filename;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
  }

  function recoveryFilename(label) {
    return `nexus-tav-cloud-recovery-${label}-${new Date().toISOString().replace(/[:.]/g, "-")}.json`;
  }

  function downloadCloudRecovery(cloud, xpTotal, label) {
    if (!cloud) return;
    downloadJson({
      format: "nexus-tav-cloud-recovery",
      schemaVersion: 1,
      exportedAt: new Date().toISOString(),
      revision: Number(cloud.revision || 0),
      xpTotalAtBackup: Number(xpTotal || 0),
      workspace: cloud.state
    }, recoveryFilename(label || "snapshot"));
  }

  async function sha256Hex(value) {
    const bytes = new TextEncoder().encode(value);
    const digest = await crypto.subtle.digest("SHA-256", bytes);
    return Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, "0")).join("");
  }

  function downloadLocalRecovery(raw, label = "sebelum-cloud") {
    if (!raw) return;
    const blob = new Blob([raw], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `nexus-tav-recovery-${label}-${new Date().toISOString().replace(/[:.]/g, "-")}.json`;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
  }

  async function readXpTotal() {
    const { data, error } = await client.rpc("get_user_xp_total");
    if (error) throw error;
    const value = Array.isArray(data) ? data[0] : data;
    const total = Number(value?.xp_total ?? value);
    if (!Number.isSafeInteger(total) || total < 0) {
      throw new Error("Server tidak mengembalikan total XP yang valid.");
    }
    return total;
  }

  async function readWorkspace() {
    const { data, error } = await client
      .from("user_workspaces")
      .select("state,revision,updated_at")
      .eq("user_id", currentUser.id)
      .maybeSingle();
    if (error) throw error;
    return data || null;
  }

  function writeStateForLegacyFrame(serialized) {
    isApplyingCloud = true;
    try {
      // Write through the iframe's own Storage object. The iframe will not
      // receive a storage event for its own write, so it cannot race its
      // explicit reload by first reloading an old in-memory V2 state.
      let legacyStorage = null;
      try {
        // Access can briefly throw while the iframe is navigating or showing a
        // cross-origin document. The parent origin remains the canonical store;
        // applyToLegacy reloads the iframe onto the same-origin learning page.
        legacyStorage = frame.contentWindow?.localStorage || null;
      } catch (error) {
        console.warn("Legacy frame storage is temporarily unavailable; using gateway storage:", error);
      }
      if (legacyStorage) {
        ignoredGatewayStorageEventValue = serialized;
        legacyStorage.setItem(KEY, serialized);
      } else {
        localStorage.setItem(KEY, serialized);
      }
    } finally {
      isApplyingCloud = false;
    }
  }

  function applyToLegacy(state) {
    const serialized = JSON.stringify(state);
    writeStateForLegacyFrame(serialized);
    markLocalWorkspaceOwner();
    lastLocalXp = Number(state.stats?.xp || 0);
    try { lastSyncedWorkspaceJson = JSON.stringify(Core.sanitizeForCloud(state)); }
    catch (error) { lastSyncedWorkspaceJson = null; console.warn("Could not record cloud sync baseline:", error); }
    syncPaused = false;
    frame.src = "/legacy/index.html";
    showApp();
    setSync("Cloud tersambung", "ok");
  }

  function localStateOrNull(parsed) {
    if (!parsed?.state || !Core.hasMeaningfulLegacyData(parsed.state)) return null;
    return parsed.state;
  }

  async function saveWorkspace(state, expectedRevision) {
    const clean = Core.sanitizeForCloud(state);
    const { data, error } = await client.rpc("save_user_workspace", {
      p_state: clean,
      p_expected_revision: expectedRevision
    });
    if (error) throw error;
    const row = Array.isArray(data) ? data[0] : data;
    if (!row || !Number.isSafeInteger(Number(row.revision))) {
      throw new Error("Server tidak mengembalikan revision workspace yang valid.");
    }
    revision = Number(row.revision);
  }

  async function importLegacyWorkspace(state) {
    const legacyXp = Core.legacyImportXp(state);
    const clean = Core.sanitizeForCloud(state);
    const { data, error } = await client.rpc("import_legacy_workspace", {
      p_state: clean,
      p_legacy_xp: legacyXp
    });
    if (error) throw error;
    const row = Array.isArray(data) ? data[0] : data;
    if (!row || !Number.isSafeInteger(Number(row.revision))) {
      throw new Error("Migrasi tidak mengembalikan revision workspace yang valid.");
    }
    revision = Number(row.revision);
    serverXp = Number(row.xp_total || legacyXp);
  }

  function makeDeviceState(cloudState, localState) {
    return Core.mergeForDevice(cloudState, serverXp, localState);
  }

  async function useCloudData() {
    try {
      const { local, raw, cloud } = choiceContext;
      if (raw) downloadLocalRecovery(raw, "sebelum-cloud");
      const state = makeDeviceState(cloud.state, local);
      revision = Number(cloud.revision);
      applyToLegacy(state);
      subscribeWorkspaceRealtime(currentUser.id);
      localStorage.removeItem(NEW_ACCOUNT_MARKER_KEY);
      setWarning("Progres tersinkron dari cloud. Foto profil dan file musik yang tersimpan di perangkat tidak dipindahkan otomatis.");
    } catch (error) {
      setMessage(choiceMessage, error.message || "Gagal memuat data cloud.", true);
    }
  }

  async function useDeviceData() {
    try {
      const { local, raw, cloud } = choiceContext;
      if (!local) throw new Error("Tidak ditemukan data lokal yang dapat dimigrasikan.");
      if (raw) downloadLocalRecovery(raw, "migrasi-v3");
      if (cloud) downloadCloudRecovery(cloud, serverXp, "sebelum-overwrite");

      if (!cloud) {
        await importLegacyWorkspace(local);
      } else {
        if (!confirm("Workspace cloud yang ada akan diganti dengan data perangkat ini. Cadangan lokal sudah diunduh. Lanjutkan?")) return;
        await saveWorkspace(local, Number(cloud.revision));
        serverXp = await readXpTotal();
      }

      const state = Core.mergeForDevice(Core.sanitizeForCloud(local), serverXp, local);
      applyToLegacy(state);
      subscribeWorkspaceRealtime(currentUser.id);
      localStorage.removeItem(NEW_ACCOUNT_MARKER_KEY);
      setWarning("Data perangkat berhasil dimasukkan ke akun. Saldo XP tetap mengikuti ledger akun cloud; angka XP di file lokal tidak dapat menambah atau mengganti XP cloud. File musik IndexedDB tetap berada di perangkat asal.");
    } catch (error) {
      setMessage(choiceMessage, error.message || "Migrasi data gagal.", true);
    }
  }


  async function startFreshWorkspace() {
    const context = choiceContext;
    if (!(context?.freshAccount || context?.localBelongsToAnotherAccount) || !(context.local || context.raw)) return;
    const proceed = confirm(
      "Akun baru akan dimulai dengan workspace cloud kosong. Progres lama pada perangkat ini akan dipindahkan ke arsip lokal. Setelah masuk ke workspace baru, kamu bisa mengunduh arsip itu melalui menu Apresiasi Developer. Progres lama tidak dihapus dari arsip. Lanjutkan?"
    );
    if (!proceed) return;

    try {
      if (context.raw) {
        const stamp = new Date().toISOString().replace(/[^0-9]/g, "").slice(0, 14);
        const archiveKey = DETACHED_DEVICE_BACKUP_PREFIX + stamp;
        // Archive first. If storage is full, stop without removing the original data.
        localStorage.setItem(archiveKey, context.raw);
      }
      // Unload the old learning app before removing its workspace. Otherwise its
      // in-memory state can write the old progress back into LocalStorage.
      // Mobile WebViews can occasionally miss the iframe load event: timeout
      // means abort safely, never delete the original workspace.
      await new Promise((resolve, reject) => {
        let settled = false;
        const finish = (error) => {
          if (settled) return;
          settled = true;
          clearTimeout(timer);
          frame.removeEventListener("load", onLoad);
          if (error) reject(error); else resolve();
        };
        const onLoad = () => finish();
        const timer = setTimeout(() => finish(new Error("Halaman belajar lama belum selesai ditutup. Data asli tetap aman; coba lagi.")), 8000);
        frame.addEventListener("load", onLoad, { once: true });
        frame.src = "about:blank";
      });
      if (context.raw) {
        localStorage.removeItem(KEY);
        // Clear through the iframe's Storage object as well. This guards
        // WebViews that retain a separate browsing-context wrapper during
        // iframe navigation even when both documents share the same origin.
        try { frame.contentWindow?.localStorage.removeItem(KEY); }
        catch (storageError) { console.warn("Could not clear legacy frame storage wrapper:", storageError); }
        if (localStorage.getItem(KEY) !== null) {
          throw new Error("Arsip data lama sudah dibuat, tetapi workspace aktif belum bisa dikosongkan. Data asli tetap aman; coba lagi.");
        }
      }
      revision = 0;
      serverXp = 0;
      lastLocalXp = 0;
      syncPaused = false;
      lastSyncedWorkspaceJson = null;
      localStorage.removeItem(NEW_ACCOUNT_MARKER_KEY);
      showApp();
      // Replace the iframe browsing context completely. Some embedded browsers
      // can retain an empty about:blank document after rapid source switching.
      const freshFrame = frame.cloneNode(false);
      freshFrame.removeAttribute("src");
      frame.replaceWith(freshFrame);
      frame = freshFrame;
      frame.addEventListener("load", attachLegacyStorageReconciliation);
      await new Promise((resolve, reject) => {
        let settled = false;
        const finish = (error) => {
          if (settled) return;
          settled = true;
          clearTimeout(timer);
          frame.removeEventListener("load", onLoad);
          if (error) reject(error); else resolve();
        };
        const onLoad = () => finish();
        const timer = setTimeout(() => finish(new Error("A nova sessão foi criada, mas a tela de aprendizagem ainda não carregou. Os dados antigos continuam no arquivo de segurança; recarregue a página para tentar novamente.")), 12000);
        frame.addEventListener("load", onLoad, { once: true });
        frame.src = "/legacy/index.html?fresh=" + Date.now();
      });
      const learningDocument = frame.contentDocument;
      if (!learningDocument?.getElementById("loginView") && !learningDocument?.getElementById("appView")) {
        throw new Error("A tela de aprendizagem retornou vazia. O arquivo antigo continua preservado; recarregue a página e tente novamente.");
      }
      markLocalWorkspaceOwner(currentUser?.id);
      subscribeWorkspaceRealtime(currentUser.id);
      setSync("Workspace baru siap", "ok");
      setWarning("Akun baru memakai workspace cloud kosong. Data perangkat sebelumnya tetap tersimpan dalam arsip lokal; buka menu Apresiasi Developer untuk mengekspornya sebagai file cadangan.");
    } catch (error) {
      console.error("Could not preserve the previous device workspace:", error);
      setMessage(choiceMessage, error.message || "Cadangan lokal tidak berhasil disimpan. Data lama tidak dihapus. Coba lagi.", true);
    }
  }

  async function applyRealtimeWorkspaceChange(payload, userId) {
    const incomingRevision = Number(payload?.new?.revision || 0);
    if (!currentUser || currentUser.id !== userId || !incomingRevision || incomingRevision <= revision) return;

    if (appShell.classList.contains("hidden") || !choicePanel.classList.contains("hidden") ||
        pendingTimer !== null || syncInFlight || syncPaused) {
      syncPaused = true;
      setSync("Perubahan cloud tersedia", "error");
      setWarning("Workspace berubah dari perangkat lain. Data lokal dipertahankan; gunakan Muat cloud setelah memastikan cadangan lokal tersimpan.");
      return;
    }

    let local = null;
    try {
      local = parseLocal().state;
      const localClean = local ? JSON.stringify(Core.sanitizeForCloud(local)) : null;
      if (lastSyncedWorkspaceJson !== null && localClean !== lastSyncedWorkspaceJson) {
        syncPaused = true;
        setSync("Konflik sinkronisasi", "error");
        setWarning("Perangkat ini memiliki perubahan lokal yang belum tersinkron. Tidak ada data yang ditimpa. Ekspor cadangan lokal, lalu pilih Muat cloud untuk menyelesaikan konflik.");
        return;
      }
      if (lastSyncedWorkspaceJson === null && local && Core.hasMeaningfulLegacyData(local)) {
        syncPaused = true;
        setSync("Konflik sinkronisasi", "error");
        setWarning("Data lokal belum memiliki basis sinkronisasi. Perubahan dari perangkat lain ditahan agar progres perangkat ini tidak hilang.");
        return;
      }
    } catch (error) {
      syncPaused = true;
      setSync("Data lokal perlu diperiksa", "error");
      setWarning("Data lokal tidak dapat dibandingkan dengan cloud. Sinkronisasi real-time dihentikan untuk melindungi progres.");
      return;
    }

    try {
      const latest = await readWorkspace();
      if (!currentUser || currentUser.id !== userId || !latest || Number(latest.revision) <= revision) return;
      if (pendingTimer !== null || syncInFlight || syncPaused) {
        syncPaused = true;
        setSync("Konflik sinkronisasi", "error");
        setWarning("Ada perubahan lokal saat pembaruan cloud dimuat. Gunakan Muat cloud setelah mengekspor cadangan.");
        return;
      }
      const xpTotal = await readXpTotal();
      if (!currentUser || currentUser.id !== userId) return;
      serverXp = xpTotal;
      revision = Number(latest.revision);
      applyToLegacy(makeDeviceState(latest.state, local));
      setSync("Tersinkron • real-time", "ok");
      setWarning("Perubahan dari perangkat lain berhasil diterapkan.");
    } catch (error) {
      console.error("Realtime workspace update failed:", error);
      setSync("Realtime tertunda", "error");
      setWarning("Perubahan cloud terdeteksi, tetapi gagal dimuat. Gunakan tombol Muat cloud untuk mencoba kembali.");
    }
  }

  function subscribeWorkspaceRealtime(userId) {
    if (!client || !userId || typeof client.channel !== "function") return;
    if (workspaceChannel) {
      if (typeof client.removeChannel === "function") client.removeChannel(workspaceChannel).catch(() => {});
      workspaceChannel = null;
    }
    workspaceChannel = client
      .channel("workspace-live-" + userId)
      .on("postgres_changes", {
        event: "*",
        schema: "public",
        table: "user_workspaces",
        filter: "user_id=eq." + userId
      }, payload => {
        void applyRealtimeWorkspaceChange(payload, userId);
      })
      .subscribe(status => {
        if (status === "SUBSCRIBED") {
          if (!appShell.classList.contains("hidden")) setSync("Cloud tersambung • real-time", "ok");
        } else if (status === "CHANNEL_ERROR" || status === "TIMED_OUT") {
          setWarning("Sinkronisasi otomatis antarperangkat sedang terputus. Penyimpanan cloud tetap dapat dicoba; gunakan Muat cloud untuk pembaruan manual.");
        }
      });
  }

  function unsubscribeWorkspaceRealtime() {
    if (workspaceChannel && client && typeof client.removeChannel === "function") {
      client.removeChannel(workspaceChannel).catch(error => console.warn("Realtime channel cleanup failed:", error));
    }
    workspaceChannel = null;
    lastSyncedWorkspaceJson = null;
  }

  async function bootAuthenticatedSession(session, options = {}) {
    if (passwordRecoveryMode || activeSessionBoot) return;
    const freshAccount = options.freshAccount === true ||
      localStorage.getItem(NEW_ACCOUNT_MARKER_KEY) === String(session?.user?.id || "");
    const storedLocalOwner = getLocalWorkspaceOwner();
    const localBelongsToAnotherAccount = Core.isWorkspaceOwnerMismatch(storedLocalOwner, session?.user?.id);
    activeSessionBoot = true;
    currentUser = session.user;
    setMessage(authMessage, "");
    setSync("Memuat workspace");
    try {
      const [cloud, xpTotal, parsedLocal] = await Promise.all([
        readWorkspace(),
        readXpTotal(),
        Promise.resolve().then(() => {
          try { return parseLocal(); }
          catch (error) {
            if (!freshAccount && !localBelongsToAnotherAccount) throw error;
            return { raw: localStorage.getItem(KEY), state: null, parseError: error };
          }
        })
      ]);
      // A password-recovery callback can arrive while the account bootstrap
      // requests are in flight. Never let that bootstrap replace the recovery UI.
      if (passwordRecoveryMode) return;
      serverXp = xpTotal;
      const local = localStateOrNull(parsedLocal);

      // A device workspace linked to a different account is not a competing
      // copy of this account's data. Archive its exact raw bytes before loading
      // the active account's cloud workspace.
      if (cloud && localBelongsToAnotherAccount) {
        if (parsedLocal.raw) archiveForeignLocalWorkspace(parsedLocal.raw);
        applyToLegacy(makeDeviceState(cloud.state, null));
        revision = Number(cloud.revision);
        subscribeWorkspaceRealtime(currentUser.id);
        setWarning(parsedLocal.raw
          ? "Data perangkat dari akun sebelumnya sudah diarsipkan di browser ini. Workspace akun yang sedang masuk dimuat dari cloud; progres akun lama tidak dicampur."
          : "Akun aktif. Workspace dimuat dari cloud.");
        return;
      }

      let localWorkspaceDiffersFromCloud = false;
      if (cloud && local) {
        const localClean = Core.sanitizeForCloud(local);
        const cloudJson = Core.stableStringify(cloud.state);
        const localJson = Core.stableStringify(localClean);
        // XP is a server-owned ledger, excluded from the workspace payload.
        // A stale device XP total must not trigger a workspace conflict prompt.
        localWorkspaceDiffersFromCloud = cloudJson !== localJson;
      }

      if (cloud && localWorkspaceDiffersFromCloud &&
          storedLocalOwner === String(currentUser.id)) {
        // When this browser explicitly records the same account as the owner,
        // treat a different local snapshot as stale/unsynced device cache.
        // Cloud is canonical for normal returning-account sign-in. Archive the
        // exact local bytes before applying cloud; never overwrite cloud here.
        if (parsedLocal.raw) archiveForeignLocalWorkspace(parsedLocal.raw);
        applyToLegacy(makeDeviceState(cloud.state, local));
        revision = Number(cloud.revision);
        subscribeWorkspaceRealtime(currentUser.id);
        localStorage.removeItem(NEW_ACCOUNT_MARKER_KEY);
        setWarning("Akun berhasil masuk dan progres cloud dimuat. Data perangkat yang berbeda sudah diarsipkan di browser ini sebagai cadangan; data cloud tidak ditimpa. Foto profil tetap lokal.");
        return;
      }

      if (cloud && localWorkspaceDiffersFromCloud) {
        // If this browser has no reliable owner marker, do not guess whether
        // its local data belongs to this account. Keep the explicit safe choice.
        showChoice(
          "Data belajar ditemukan di dua tempat",
          "Data cloud akun tersedia, tetapi kepemilikan data perangkat belum dapat dipastikan. Gunakan data cloud untuk melanjutkan akun ini, atau ekspor dan migrasikan data perangkat hanya bila memang itu progres akun yang benar.",
          { hasCloud: true, hasLocal: true, cloud, local, raw: parsedLocal.raw }
        );
        return;
      }

      if (cloud) {
        localStorage.removeItem(NEW_ACCOUNT_MARKER_KEY);
        applyToLegacy(makeDeviceState(cloud.state, local));
        revision = Number(cloud.revision);
        subscribeWorkspaceRealtime(currentUser.id);
        setWarning("Akun aktif. File musik dan foto profil tetap lokal pada setiap perangkat.");
      } else if ((freshAccount || localBelongsToAnotherAccount) && parsedLocal.raw) {
        showChoice(
          localBelongsToAnotherAccount ? "Data perangkat dari akun sebelumnya ditemukan" : "Akun baru siap — data perangkat lama ditemukan",
          localBelongsToAnotherAccount
            ? "Browser ini masih menyimpan progres yang terakhir dikaitkan dengan akun lain. Kamu boleh mengimpor data itu ke akun ini hanya bila memang ingin memindahkannya; pilih mulai workspace baru untuk mengarsipkannya dan memulai bersih."
            : "Akun ini belum memiliki workspace cloud. Browser ini masih menyimpan data dari sesi sebelumnya; itu adalah data perangkat, bukan data cloud akun baru. Pilih mulai bersih untuk mengarsipkannya tanpa menghapus file, atau impor progres lama secara sadar ke akun baru.",
          { hasCloud: false, hasLocal: Boolean(local), local, raw: parsedLocal.raw, freshAccount: true, localBelongsToAnotherAccount }
        );
      } else if (local) {
        showChoice(
          "Migrasikan progres perangkat?",
          "Akun ini belum memiliki workspace cloud, tetapi data belajar lama ditemukan di perangkat ini. Impor data akan mempertahankan progres, catatan, dan statistik; XP lama dicatat sebagai saldo migrasi satu kali.",
          { hasCloud: false, hasLocal: true, local, raw: parsedLocal.raw }
        );
      } else {
        revision = 0;
        lastLocalXp = 0;
        markLocalWorkspaceOwner(currentUser?.id);
        localStorage.removeItem(NEW_ACCOUNT_MARKER_KEY);
        showApp();
        frame.src = "/legacy/index.html";
        setSync("Akun siap — menunggu aktivitas", "ok");
        subscribeWorkspaceRealtime(currentUser.id);
      }
    } catch (error) {
      console.error("Nexus cloud boot failed:", error);
      showAuth("Gagal memuat akun cloud: " + (error.message || "periksa koneksi dan status backend."));
    } finally {
      activeSessionBoot = false;
    }
  }

  function discardUnverifiedPendingXp() {
    if (!currentUser) return 0;
    const queue = readPending();
    const rejectedCount = queue.filter(item => item?.userId === currentUser.id).length;
    if (rejectedCount) {
      writePending(queue.filter(item => item?.userId !== currentUser.id));
    }
    return rejectedCount;
  }

  async function processLocalChange() {
    if (!currentUser || syncPaused || isApplyingCloud || syncInFlight || appShell.classList.contains("hidden")) return;
    const parsed = parseLocal();
    if (!parsed.state) return;
    syncInFlight = true;

    try {
    const localXp = Math.max(0, Math.floor(Number(parsed.state.stats?.xp || 0)));
    const rejectedLocalXpChange = localXp !== serverXp && localXp !== lastLocalXp;

    // Cloud XP is now issued only by a server-validated quiz attempt. Browser
    // LocalStorage changes and legacy XP messages are never promoted to XP.
    if (localXp !== serverXp) {
      parsed.state.stats = parsed.state.stats || {};
      parsed.state.stats.xp = serverXp;
      isApplyingCloud = true;
      localStorage.setItem(KEY, JSON.stringify(parsed.state));
      isApplyingCloud = false;
    }
    lastLocalXp = serverXp;

      await saveWorkspace(parsed.state, revision);
      lastSyncedWorkspaceJson = JSON.stringify(Core.sanitizeForCloud(parsed.state));
      setSync("Tersinkron", "ok");
      if (rejectedLocalXpChange) {
        setWarning("Perubahan XP dari browser ditolak. Saldo akun mengikuti hasil quiz yang diperiksa server.");
      } else {
        setWarning("");
      }
    } catch (error) {
      if (String(error.message || error).includes("workspace_revision_conflict") || error.code === "40001") {
        syncPaused = true;
        setSync("Konflik sinkronisasi", "error");
        setWarning("Workspace berubah dari perangkat lain. Sinkronisasi dihentikan agar data tidak tertimpa. Gunakan tombol Muat cloud setelah mengekspor cadangan lokal.");
      } else {
        setSync("Menunggu jaringan", "error");
        setWarning("Belum berhasil menyimpan perubahan ke cloud. Progres lokal tetap ada dan akan dicoba kembali saat ada perubahan berikutnya.");
      }
      console.error("Workspace sync failed:", error);
    } finally {
      syncInFlight = false;
      if (syncRequestedWhileBusy) {
        syncRequestedWhileBusy = false;
        scheduleSync();
      }
    }
  }

  function scheduleSync() {
    if (!currentUser || syncPaused || isApplyingCloud) return;
    if (syncInFlight) { syncRequestedWhileBusy = true; return; }
    clearTimeout(pendingTimer);
    pendingTimer = setTimeout(() => {
      pendingTimer = null;
      syncChain = syncChain.then(processLocalChange).catch(error => console.error(error));
    }, 900);
  }

  function resumePendingXp() {
    if (!currentUser) return;
    syncChain = syncChain.then(async () => {
      if (!currentUser) return;
      const rejectedCount = discardUnverifiedPendingXp();
      try {
        serverXp = await readXpTotal();
        const parsed = parseLocal();
        if (parsed.state) {
          parsed.state.stats = parsed.state.stats || {};
          if (Number(parsed.state.stats.xp || 0) !== serverXp) {
            parsed.state.stats.xp = serverXp;
            isApplyingCloud = true;
            localStorage.setItem(KEY, JSON.stringify(parsed.state));
            isApplyingCloud = false;
          }
          lastLocalXp = serverXp;
        }
        if (rejectedCount) {
          setWarning(String(rejectedCount) + " aktivitas XP lama dari browser tidak diverifikasi dan tidak dipindahkan ke cloud. XP yang sudah tercatat di akun tetap aman.");
        }
        setSync("Tersinkron", "ok");
      } catch (error) {
        console.error("Authoritative XP refresh failed:", error);
        setSync("XP belum diperbarui", "error");
        setWarning("Saldo XP belum dapat diperiksa dari server. Data aktivitas belajar tetap tersimpan di perangkat.");
      }
    }).catch(error => console.error("XP refresh chain failed:", error));
  }

  async function exportCloudBackup() {
    if (!currentUser) throw new Error("Masuk ke akun terlebih dahulu.");
    const cloud = await readWorkspace();
    if (!cloud) throw new Error("Belum ada workspace cloud untuk diekspor.");

    const xpLedger = [];
    const pageSize = 500;
    for (let offset = 0; ; offset += pageSize) {
      const { data, error } = await client.from("xp_events")
        .select("event_id,reason,points,created_at")
        .order("created_at", { ascending: true })
        .order("event_id", { ascending: true })
        .range(offset, offset + pageSize - 1);
      if (error) throw error;
      const page = data || [];
      xpLedger.push(...page);
      if (page.length < pageSize) break;
      if (offset >= 100000) throw new Error("Riwayat XP terlalu besar untuk satu ekspor browser.");
    }

    const payload = {
      format: "nexus-tav-cloud-backup",
      schemaVersion: 1,
      exportedAt: new Date().toISOString(),
      revision: Number(cloud.revision || 0),
      workspace: Core.sanitizeForCloud(cloud.state),
      xpLedger: xpLedger.map(item => ({
        eventId: item.event_id,
        reason: item.reason,
        points: Number(item.points),
        createdAt: item.created_at
      }))
    };
    payload.checksum = await sha256Hex(JSON.stringify(payload));
    downloadJson(payload, `nexus-tav-cloud-backup-${new Date().toISOString().slice(0,10)}.json`);
    setWarning("Cadangan cloud berhasil dibuat. Ledger XP disertakan untuk catatan; pemulihan tidak menulis ulang atau menambah XP.");
  }

  async function importCloudBackupFile(file) {
    if (!currentUser) throw new Error("Masuk ke akun terlebih dahulu.");
    if (!file) return;
    if (file.size > 5000000) throw new Error("Ukuran file backup melebihi batas 5 MB.");

    const parsed = JSON.parse(await file.text());
    if (!parsed || parsed.format !== "nexus-tav-cloud-backup" || parsed.schemaVersion !== 1) {
      throw new Error("Format atau versi backup cloud tidak dikenali.");
    }
    const suppliedChecksum = parsed.checksum;
    const payload = { ...parsed };
    delete payload.checksum;
    if (typeof suppliedChecksum !== "string" || suppliedChecksum !== await sha256Hex(JSON.stringify(payload))) {
      throw new Error("Checksum backup tidak cocok. File mungkin rusak atau telah diubah.");
    }
    const clean = Core.sanitizeForCloud(parsed.workspace);
    const xpTotal = await readXpTotal();
    const [current, local] = await Promise.all([
      readWorkspace(),
      Promise.resolve(parseLocal())
    ]);

    if (local.raw) downloadLocalRecovery(local.raw, "sebelum-pulihkan-cloud");
    if (current) downloadCloudRecovery(current, xpTotal, "sebelum-pulihkan-cloud");

    const proceed = confirm(
      "Pulihkan workspace dari file backup ini? Data workspace cloud saat ini dan data perangkat akan dicadangkan terlebih dahulu. XP tetap mengikuti ledger akun saat ini dan tidak diimpor dari file."
    );
    if (!proceed) return;

    await saveWorkspace(clean, Number(current?.revision || 0));
    serverXp = xpTotal;
    const nextState = Core.mergeForDevice(clean, serverXp, local.state);
    applyToLegacy(nextState);
    setWarning("Workspace berhasil dipulihkan. XP tidak diubah; saldo berasal dari ledger akun. File foto dan musik tetap lokal.");
  }

  async function refreshFromCloud() {
    if (!currentUser) return;
    setSync("Memuat ulang cloud", "");

    // A manual cloud refresh must not race a debounced or in-flight local save.
    // Cancel a save that has not started, then queue the refresh after any save
    // already running. This prevents applying an older cloud snapshot over a
    // newer write that completed while the read request was in flight.
    if (pendingTimer !== null) {
      clearTimeout(pendingTimer);
      pendingTimer = null;
    }

    const refreshTask = syncChain.then(async () => {
      if (!currentUser) return;
      const refreshUserId = currentUser.id;
      const parsed = parseLocal();
      const [cloud, xpTotal] = await Promise.all([readWorkspace(), readXpTotal()]);
      if (!currentUser || currentUser.id !== refreshUserId) return;
      if (!cloud) {
        setWarning("Belum ada workspace cloud untuk akun ini.");
        return;
      }
      if (parsed.raw) downloadLocalRecovery(parsed.raw, "sebelum-refresh-cloud");
      serverXp = xpTotal;
      revision = Number(cloud.revision);
      syncPaused = false;
      applyToLegacy(makeDeviceState(cloud.state, parsed.state));
      setWarning("Workspace cloud dimuat ulang. Data lokal sebelumnya telah diunduh sebagai cadangan.");
    });

    syncChain = refreshTask.catch(error => {
      console.error("Queued cloud refresh failed:", error);
    });

    try {
      await refreshTask;
    } catch (error) {
      setWarning("Gagal memuat ulang cloud: " + (error.message || "kesalahan tidak diketahui"));
    }
  }

  async function createAnotherAccount() {
    if (!currentUser || !client) return;
    const confirmed = confirm(
      "Kamu akan keluar dari akun saat ini. Data cloud akun lama TIDAK dihapus, dan data perangkat tetap disimpan. Setelah keluar, kamu bisa membuat akun baru. Lanjutkan?"
    );
    if (!confirmed) return;
    await signOut();
    if (!currentUser) {
      setMessage(authMessage, "Kamu sudah keluar. Masukkan email dan kata sandi untuk membuat akun baru. Data cloud akun lama tetap aman dan tidak dihapus.");
    }
  }

  async function signOut() {
    if (!client) return;
    const { error } = await client.auth.signOut();
    if (error) {
      setWarning("Gagal keluar: " + error.message);
      return;
    }
    currentUser = null;
    revision = 0;
    serverXp = 0;
    syncPaused = false;
    unsubscribeWorkspaceRealtime();
    showAuth("Anda telah keluar dari akun.");
    setSync("Tidak terhubung");
  }

  function enableLocalMode() {
    currentUser = null;
    authPanel.classList.add("hidden");
    choicePanel.classList.add("hidden");
    appShell.classList.remove("hidden");
    $("accountLabel").textContent = "Mode lokal";
    $("cloudControls").classList.add("hidden");
    setSync("Penyimpanan perangkat", "");
    setWarning("Mode lokal aktif. Progres hanya tersimpan di browser ini dan tidak disinkronkan ke akun cloud.");
    frame.src = "/legacy/index.html";
  }

  function connect() {
    const configured = Config.supabaseUrl && Config.supabasePublishableKey;
    if (!configured || !window.supabase?.createClient) {
      $("backendNotice").classList.remove("hidden");
      $("backendNotice").textContent = "Koneksi backend belum siap atau publishable key belum dikonfigurasi. Aplikasi lokal tetap bisa dibuka, tetapi sinkronisasi cloud belum tersedia.";
      showAuth();
      return;
    }

    client = window.supabase.createClient(Config.supabaseUrl, Config.supabasePublishableKey, {
      auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true }
    });

    $("authForm").addEventListener("submit", async event => {
      event.preventDefault();
      const email = $("email").value.trim();
      const password = $("password").value;
      $("signInBtn").disabled = true;
      $("signUpBtn").disabled = true;
      try {
        const { data, error } = await client.auth.signInWithPassword({ email, password });
        if (error) throw error;
        await bootAuthenticatedSession(data.session, {
          freshAccount: localStorage.getItem(NEW_ACCOUNT_MARKER_KEY) === String(data.session?.user?.id || "")
        });
      } catch (error) {
        setMessage(authMessage, error.message || "Gagal masuk.", true);
      } finally {
        $("signInBtn").disabled = false;
        $("signUpBtn").disabled = false;
      }
    });

    $("signUpBtn").addEventListener("click", async () => {
      const email = $("email").value.trim();
      const password = $("password").value;
      if (!email || password.length < 8) {
        setMessage(authMessage, "Isi email dan kata sandi minimal 8 karakter terlebih dahulu.", true);
        return;
      }
      $("signInBtn").disabled = true;
      $("signUpBtn").disabled = true;
      try {
        const { data, error } = await client.auth.signUp({
          email,
          password,
          options: { emailRedirectTo: window.location.origin + "/" }
        });
        if (error) throw error;
        if (data.session && data.user?.id) {
          localStorage.setItem(NEW_ACCOUNT_MARKER_KEY, String(data.user.id));
          await bootAuthenticatedSession(data.session, { freshAccount: true });
        } else if (data.user?.id) {
          localStorage.setItem(NEW_ACCOUNT_MARKER_KEY, String(data.user.id));
          setMessage(authMessage, "Akun dibuat. Periksa email untuk konfirmasi, lalu masuk kembali. Data perangkat lama akan dipisahkan dari workspace akun baru.");
        } else {
          setMessage(authMessage, "Akun dibuat. Periksa email untuk konfirmasi, lalu masuk kembali. Data perangkat lama akan dipisahkan dari workspace akun baru.");
        }
      } catch (error) {
        setMessage(authMessage, error.message || "Gagal membuat akun.", true);
      } finally {
        $("signInBtn").disabled = false;
        $("signUpBtn").disabled = false;
      }
    });

    $("forgotPasswordBtn").addEventListener("click", async () => {
      const email = $("email").value.trim();
      if (!email) {
        setMessage(authMessage, "Masukkan email akun terlebih dahulu.", true);
        $("email").focus();
        return;
      }
      $("forgotPasswordBtn").disabled = true;
      try {
        const { error } = await client.auth.resetPasswordForEmail(email, {
          redirectTo: window.location.origin + "/"
        });
        if (error) throw error;
        setMessage(authMessage, "Jika alamat email terdaftar, tautan pemulihan akan dikirim. Periksa kotak masuk dan folder spam.");
      } catch (error) {
        setMessage(authMessage, error.message || "Permintaan pemulihan gagal.", true);
      } finally {
        $("forgotPasswordBtn").disabled = false;
      }
    });

    $("cancelRecoveryBtn").addEventListener("click", () => showAuth("Pemulihan kata sandi dibatalkan."));
    $("saveNewPasswordBtn").addEventListener("click", async () => {
      const password = $("newPassword").value;
      const confirmation = $("confirmNewPassword").value;
      if (password.length < 8) {
        setMessage(authMessage, "Kata sandi baru minimal 8 karakter.", true);
        $("newPassword").focus();
        return;
      }
      if (password !== confirmation) {
        setMessage(authMessage, "Konfirmasi kata sandi belum sama.", true);
        $("confirmNewPassword").focus();
        return;
      }
      $("saveNewPasswordBtn").disabled = true;
      try {
        const { error } = await client.auth.updateUser({ password });
        if (error) throw error;
        passwordRecoveryMode = false;
        const { data, error: sessionError } = await client.auth.getSession();
        if (sessionError) throw sessionError;
        if (!data.session) {
          showAuth("Kata sandi berhasil diperbarui. Silakan masuk dengan kata sandi baru.");
          return;
        }
        await bootAuthenticatedSession(data.session);
        setWarning("Kata sandi berhasil diperbarui.");
      } catch (error) {
        setMessage(authMessage, error.message || "Kata sandi gagal diperbarui.", true);
      } finally {
        $("saveNewPasswordBtn").disabled = false;
      }
    });

    client.auth.onAuthStateChange((event, session) => {
      if (event === "PASSWORD_RECOVERY") {
        showPasswordRecovery();
      } else if (event === "SIGNED_OUT") {
        currentUser = null;
        revision = 0;
        serverXp = 0;
        syncPaused = false;
        unsubscribeWorkspaceRealtime();
        showAuth("Sesi akun telah berakhir.");
      } else if (event === "SIGNED_IN" && session && !passwordRecoveryMode && !activeSessionBoot && !currentUser) {
        setTimeout(() => bootAuthenticatedSession(session, {
          freshAccount: localStorage.getItem(NEW_ACCOUNT_MARKER_KEY) === String(session.user.id)
        }), 0);
      }
    });

    client.auth.getSession().then(({ data, error }) => {
      if (error) {
        showAuth(error.message);
        return;
      }
      if (passwordRecoveryMode) showPasswordRecovery();
      else if (data.session) bootAuthenticatedSession(data.session, {
        freshAccount: localStorage.getItem(NEW_ACCOUNT_MARKER_KEY) === String(data.session.user.id)
      });
      else showAuth();
    }).catch(error => showAuth(error.message || "Gagal memeriksa sesi akun."));
  }

  function attachLegacyStorageReconciliation() {
    try {
      const legacyWindow = frame.contentWindow;
      if (!legacyWindow || legacyWindow.__NEXUS_STORAGE_RECONCILIATION_INSTALLED) return;
      legacyWindow.__NEXUS_STORAGE_RECONCILIATION_INSTALLED = true;
      legacyWindow.addEventListener("storage", event => {
        if (event.key !== KEY) return;
        // Reconcile writes from other tabs or browsing contexts. Gateway cloud-state
        // writes through this frame's Storage object and performs explicit navigation.
        try {
          legacyWindow.location.reload();
        } catch (error) {
          console.error("Legacy storage reconciliation failed:", error);
        }
      });
    } catch (error) {
      console.error("Could not attach legacy storage reconciliation:", error);
    }
  }

  frame.addEventListener("load", attachLegacyStorageReconciliation);

  $("exportCloudBtn").addEventListener("click", async () => {
    try {
      await exportCloudBackup();
    } catch (error) {
      console.error("Cloud export failed:", error);
      setWarning("Ekspor cloud gagal: " + (error.message || "kesalahan tidak diketahui"));
    }
  });
  $("importCloudBtn").addEventListener("click", () => $("cloudBackupInput").click());
  $("cloudBackupInput").addEventListener("change", async event => {
    const file = event.target.files?.[0];
    try {
      await importCloudBackupFile(file);
    } catch (error) {
      console.error("Cloud restore failed:", error);
      setWarning("Pemulihan cloud gagal: " + (error.message || "kesalahan tidak diketahui"));
    } finally {
      event.target.value = "";
    }
  });

  $("startFreshBtn")?.addEventListener("click", startFreshWorkspace);
  $("createAnotherAccountBtn")?.addEventListener("click", createAnotherAccount);
  $("cancelChoiceBtn")?.addEventListener("click", async () => {
    if (currentUser) {
      await createAnotherAccount();
      return;
    }
    choiceContext = null;
    showAuth("Kembali ke halaman masuk. Data cloud dan data perangkat tidak dihapus.");
  });
  $("signOutBtn").addEventListener("click", signOut);
  $("refreshCloudBtn").addEventListener("click", refreshFromCloud);
  $("localModeBtn").addEventListener("click", enableLocalMode);

  window.addEventListener("message", event => {
    if (event.origin !== window.location.origin || event.source !== frame.contentWindow) return;
    if (!event.data || typeof event.data !== "object") return;

    if (event.data.type === "nexus-tav:xp-award") {
      console.warn("Ignored browser-originated XP message; cloud XP requires a verified quiz.");
      return;
    }

    if (!currentUser) return;
    if (event.data.type === "nexus-tav:verified-quiz-start") {
      void handleVerifiedQuizStart(event.data.requestId, event.data.subjectId);
    } else if (event.data.type === "nexus-tav:verified-quiz-submit") {
      void handleVerifiedQuizSubmit(
        event.data.requestId,
        event.data.attemptId,
        event.data.answers
      );
    } else if (event.data.type === "nexus-tav:verified-quiz-summary") {
      void handleVerifiedQuizSummary(event.data.requestId);
    }
  });

  window.addEventListener("storage", event => {
    if (event.key !== KEY) return;
    if (ignoredGatewayStorageEventValue !== null &&
        event.newValue === ignoredGatewayStorageEventValue) {
      ignoredGatewayStorageEventValue = null;
      return;
    }
    if (!isApplyingCloud) scheduleSync();
  });
  window.addEventListener("online", () => scheduleSync());

  connect();
})();
