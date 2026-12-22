/* Pembelajaran AI — Online Auth & Cloud Workspace
 * Public client uses a Supabase publishable key only. No service-role secret belongs here.
 */
(() => {
  "use strict";

  const SUPABASE_URL = "https://fxvbvyhxtprfxwgocnnn.supabase.co";
  const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_RlvFkykEZqlTmmwmcsRNPQ_xV5ieVjl";
  const STORAGE_KEY = "nexus_tav_ultra_detail_v2";
  const LINKED_USER_KEY = "pembelajaran_ai_cloud_user_v1";
  const LAST_SYNC_SNAPSHOT_KEY = "pembelajaran_ai_cloud_snapshot_v1";
  const supabaseSdk = window.supabase;

  const state = {
    client: null,
    user: null,
    revision: 0,
    channel: null,
    saveTimer: null,
    saveInFlight: false,
    saveQueued: false,
    applyingRemote: false,
    syncPromise: null,
    syncUserId: null,
    lastStatus: "local"
  };

  const app = () => window.PembelajaranApp || null;
  const byId = id => document.getElementById(id);
  const escapeHtml = value => String(value ?? "").replace(/[&<>"']/g, ch => ({
    "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;"
  }[ch]));
  const jsonClone = value => JSON.parse(JSON.stringify(value ?? {}));

  function message(error) {
    const code = error?.code || "";
    const raw = error?.message || "Terjadi kesalahan yang tidak diketahui.";
    if (code === "invalid_credentials") return "Email atau kata sandi tidak benar.";
    if (code === "email_not_confirmed") return "Email belum diverifikasi. Periksa kotak masuk kamu.";
    if (code === "user_already_exists") return "Email ini sudah terdaftar. Silakan masuk.";
    if (code === "40001" || /workspace_revision_conflict/i.test(raw)) return "Ada perubahan dari perangkat lain. Sinkronisasi dihentikan agar data tidak tertimpa.";
    if (/Failed to fetch|NetworkError/i.test(raw)) return "Koneksi internet gagal. Data lokal tetap tersedia.";
    return raw;
  }

  function notify(text, type) {
    const instance = app();
    if (instance && typeof instance.toast === "function") instance.toast(text, type || "info");
    else setStatus("local", text);
  }

  function setStatus(mode, text) {
    state.lastStatus = mode;
    const badge = byId("onlineCloudBadge");
    if (badge) {
      const labels = {
        local: "Mode perangkat",
        connecting: "Menghubungkan…",
        online: "Online tersinkron",
        syncing: "Menyimpan cloud…",
        conflict: "Konflik sinkronisasi",
        error: "Online bermasalah"
      };
      badge.textContent = labels[mode] || "Status akun";
      badge.dataset.mode = mode;
      badge.title = text || labels[mode] || "";
    }
    const modalStatus = byId("onlineCloudStatus");
    if (modalStatus && text) modalStatus.textContent = text;
  }

  function ensureUi() {
    const loginForm = byId("loginForm");
    if (loginForm && !byId("onlineLoginLauncher")) {
      const launch = document.createElement("section");
      launch.id = "onlineLoginLauncher";
      launch.className = "mt-4 rounded-2xl border border-emerald-400/20 bg-emerald-400/5 p-4";
      launch.innerHTML =
        '<div class="flex items-start gap-3">' +
          '<div class="w-9 h-9 rounded-xl bg-emerald-400/10 text-emerald-300 flex items-center justify-center"><i class="fa-solid fa-cloud"></i></div>' +
          '<div class="min-w-0 flex-1"><div class="font-bold text-white text-sm">Akun online & sinkronisasi</div>' +
          '<p class="text-xs text-slate-400 mt-1 leading-5">Simpan progres di cloud dan lanjutkan belajar dari perangkat lain.</p>' +
          '<button id="onlineLoginOpen" type="button" class="mt-3 rounded-xl bg-emerald-500/15 border border-emerald-400/25 px-3 py-2 text-xs font-bold text-emerald-200">Masuk / Daftar akun online</button></div></div>';
      loginForm.parentNode.insertBefore(launch, loginForm.nextSibling);
      byId("onlineLoginOpen")?.addEventListener("click", openModal);
    }

    if (!byId("onlineCloudBadge")) {
      const badge = document.createElement("button");
      badge.id = "onlineCloudBadge";
      badge.type = "button";
      badge.className = "fixed left-3 bottom-3 z-[10030] rounded-full border border-slate-600/60 bg-slate-950/95 px-3 py-2 text-[11px] font-bold text-slate-200 shadow-2xl";
      badge.textContent = "Mode perangkat";
      badge.addEventListener("click", openModal);
      document.body.appendChild(badge);
    }

    if (!byId("onlineAuthModal")) {
      const modal = document.createElement("div");
      modal.id = "onlineAuthModal";
      modal.className = "fixed inset-0 z-[10050] hidden items-center justify-center bg-slate-950/85 p-4 backdrop-blur-sm";
      modal.innerHTML =
        '<section class="w-full max-w-md rounded-[26px] border border-slate-700 bg-slate-900 p-5 shadow-2xl">' +
          '<div class="flex items-start justify-between gap-3"><div><div class="text-[10px] font-bold uppercase tracking-[.2em] text-emerald-300">Pembelajaran AI • Online</div>' +
          '<h2 class="mt-2 text-xl font-extrabold text-white">Akun & sinkronisasi</h2><p class="mt-1 text-xs leading-5 text-slate-400">Gunakan email dan kata sandi. Progres belajar akan tersimpan pada akunmu.</p></div>' +
          '<button id="onlineAuthClose" type="button" class="h-9 w-9 rounded-xl bg-white/5 text-slate-300" aria-label="Tutup">✕</button></div>' +
          '<form id="onlineAuthForm" class="mt-5 space-y-3">' +
            '<label class="block text-xs font-semibold text-slate-300">Nama tampilan <span class="text-slate-500">(untuk daftar)</span><input id="onlineAuthName" maxlength="80" autocomplete="name" class="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-3 text-sm text-white" placeholder="Nama kamu"></label>' +
            '<label class="block text-xs font-semibold text-slate-300">Kelas <span class="text-slate-500">(opsional)</span><input id="onlineAuthClass" maxlength="40" class="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-3 text-sm text-white" placeholder="Contoh: X TE 1"></label>' +
            '<label class="block text-xs font-semibold text-slate-300">Email<input id="onlineAuthEmail" type="email" required autocomplete="email" class="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-3 text-sm text-white" placeholder="nama@email.com"></label>' +
            '<label class="block text-xs font-semibold text-slate-300">Kata sandi<input id="onlineAuthPassword" type="password" required minlength="8" autocomplete="current-password" class="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-3 text-sm text-white" placeholder="Minimal 8 karakter"></label>' +
            '<div class="grid grid-cols-2 gap-2 pt-1"><button id="onlineSignIn" type="button" class="rounded-xl bg-brand-600 px-3 py-3 text-sm font-bold text-white">Masuk</button>' +
            '<button id="onlineSignUp" type="button" class="rounded-xl border border-emerald-400/30 bg-emerald-400/10 px-3 py-3 text-sm font-bold text-emerald-200">Daftar</button></div>' +
          '</form>' +
          '<div id="onlineCloudStatus" class="mt-4 rounded-xl border border-slate-700 bg-slate-950/70 p-3 text-xs leading-5 text-slate-300" aria-live="polite">Siap menghubungkan akun.</div>' +
          '<div class="mt-3 flex flex-wrap gap-2"><button id="onlineSyncNow" type="button" class="hidden rounded-xl border border-sky-400/25 bg-sky-400/10 px-3 py-2 text-xs font-bold text-sky-200">Ambil data terbaru</button>' +
          '<button id="onlineSignOut" type="button" class="hidden rounded-xl border border-rose-400/25 bg-rose-400/10 px-3 py-2 text-xs font-bold text-rose-200">Putuskan akun online</button></div>' +
          '<p class="mt-4 text-[10px] leading-5 text-slate-500">Mode perangkat tetap tersedia tanpa akun. Jangan gunakan kata sandi yang sama dengan akun penting lain. Jangan bagikan data masuk kepada siapa pun.</p>' +
        '</section>';
      document.body.appendChild(modal);
      byId("onlineAuthClose").addEventListener("click", closeModal);
      modal.addEventListener("click", event => { if (event.target === modal) closeModal(); });
      byId("onlineSignIn").addEventListener("click", signIn);
      byId("onlineSignUp").addEventListener("click", signUp);
      byId("onlineAuthForm").addEventListener("submit", event => { event.preventDefault(); signIn(); });
      byId("onlineSyncNow").addEventListener("click", pullLatest);
      byId("onlineSignOut").addEventListener("click", disconnectCloud);
    }
  }

  function openModal() {
    ensureUi();
    const modal = byId("onlineAuthModal");
    if (!modal) return;
    const instance = app();
    const user = instance?.state?.user || {};
    if (byId("onlineAuthName") && !byId("onlineAuthName").value) byId("onlineAuthName").value = user.name || "";
    if (byId("onlineAuthClass") && !byId("onlineAuthClass").value) byId("onlineAuthClass").value = user.kelas || "";
    modal.classList.remove("hidden");
    modal.classList.add("flex");
  }

  function closeModal() {
    const modal = byId("onlineAuthModal");
    if (!modal) return;
    modal.classList.add("hidden");
    modal.classList.remove("flex");
  }

  function localSnapshot() {
    const instance = app();
    if (!instance?.state) return {};
    return jsonClone(instance.state);
  }

  function hasLocalProgress(data) {
    const stats = data?.stats || {};
    return Boolean(
      data?.user ||
      Object.keys(data?.progress || {}).length ||
      Object.keys(data?.notes || {}).length ||
      Object.keys(data?.lessonDone || {}).length ||
      (data?.favorites || []).length ||
      (data?.studyLog || []).length ||
      (data?.summaries || []).length ||
      Number(stats.totalStudySeconds || 0) > 0 ||
      Number(stats.xp || 0) > 0 ||
      Number(stats.quizAttempts || 0) > 0
    );
  }

  function backupLocal(data) {
    try {
      const key = STORAGE_KEY + "_pre_cloud_" + Date.now();
      localStorage.setItem(key, JSON.stringify(data));
      return key;
    } catch (error) {
      console.warn("Local backup before cloud sync could not be written.", error);
      return null;
    }
  }

  function rememberCloudSnapshot(data) {
    try { localStorage.setItem(LAST_SYNC_SNAPSHOT_KEY, JSON.stringify(cloudPayload(data))); } catch (_) {}
  }

  function cloudPayload(data) {
    const copy = jsonClone(data);
    if (copy.profile && typeof copy.profile === "object") copy.profile.photo = null;
    delete copy.musicObjectUrl;
    delete copy.musicFileName;
    delete copy.musicLibraryId;
    delete copy.musicYoutubePlaying;
    return copy;
  }

  function mergeDeep(base, incoming) {
    if (!incoming || typeof incoming !== "object" || Array.isArray(incoming)) return base;
    const output = { ...(base && typeof base === "object" && !Array.isArray(base) ? base : {}) };
    for (const key of Object.keys(incoming)) {
      const value = incoming[key];
      if (value && typeof value === "object" && !Array.isArray(value)) {
        output[key] = mergeDeep(output[key], value);
      } else if (Array.isArray(value)) {
        output[key] = value.slice();
      } else {
        output[key] = value;
      }
    }
    return output;
  }

  function ensureProfileState(user, preferredState) {
    const instance = app();
    const metadata = user?.user_metadata || {};
    const name = preferredState?.user?.name ||
      metadata.full_name || metadata.name ||
      user?.email?.split("@")[0] || "Siswa";
    const kelas = preferredState?.user?.kelas ||
      metadata.class_name || "";
    const absen = preferredState?.user?.absen || "";
    instance.state.user = { name: String(name).slice(0, 80), kelas: String(kelas).slice(0, 40), absen: String(absen).slice(0, 20) };
    if (!instance.state.profile) instance.state.profile = { photo: null };
  }

  async function getCloudXp() {
    const result = await state.client.rpc("get_user_xp_total");
    if (result.error) return null;
    const row = Array.isArray(result.data) ? result.data[0] : result.data;
    return Number(row?.xp_total || 0);
  }

  async function importLocalWorkspace(data) {
    const xp = Math.max(0, Math.floor(Number(data?.stats?.xp || 0)));
    if (xp > 50000) {
      throw new Error("XP lokal melebihi batas impor aman 50.000. Ekspor cadangan dahulu; impor cloud otomatis dihentikan agar XP tidak terpotong.");
    }
    const result = await state.client.rpc("import_legacy_workspace", {
      p_state: cloudPayload(data),
      p_legacy_xp: xp
    });
    if (result.error) throw result.error;
    const row = Array.isArray(result.data) ? result.data[0] : result.data;
    state.revision = Number(row?.revision || 1);
  }

  async function saveWorkspaceNow() {
    if (!state.user || state.applyingRemote) return;
    if (state.saveTimer) {
      clearTimeout(state.saveTimer);
      state.saveTimer = null;
    }
    if (state.saveInFlight) {
      state.saveQueued = true;
      return;
    }
    const instance = app();
    if (!instance?.state || !state.client) return;
    state.saveInFlight = true;
    setStatus("syncing", "Menyimpan progres ke cloud…");
    try {
      const result = await state.client.rpc("save_user_workspace", {
        p_state: cloudPayload(instance.state),
        p_expected_revision: state.revision
      });
      if (result.error) {
        if (result.error.code === "40001" || /workspace_revision_conflict/i.test(result.error.message || "")) {
          setStatus("conflict", "Workspace berubah dari perangkat lain. Ambil data terbaru atau periksa cadangan lokal sebelum melanjutkan.");
          notify("Ada konflik data antarperangkat. Perubahan tidak ditimpa; gunakan tombol Ambil data terbaru setelah memastikan data lokal aman.", "warn");
          return;
        }
        throw result.error;
      }
      const row = Array.isArray(result.data) ? result.data[0] : result.data;
      if (row?.revision) state.revision = Number(row.revision);
      rememberCloudSnapshot(instance.state);
      setStatus("online", "Progres terakhir berhasil disimpan ke cloud.");
    } catch (error) {
      console.error("Cloud workspace save failed:", error);
      setStatus("error", message(error));
      notify("Penyimpanan cloud gagal: " + message(error), "danger");
    } finally {
      state.saveInFlight = false;
      if (state.saveQueued) {
        state.saveQueued = false;
        queueCloudSave();
      }
    }
  }

  function queueCloudSave() {
    if (!state.user || state.applyingRemote) return;
    if (state.saveTimer) clearTimeout(state.saveTimer);
    setStatus("syncing", "Perubahan lokal menunggu sinkronisasi…");
    state.saveTimer = setTimeout(() => {
      state.saveTimer = null;
      saveWorkspaceNow();
    }, 1100);
  }

  async function applyCloudWorkspace(row, localState) {
    const instance = app();
    const photo = localState?.profile?.photo ?? instance.state?.profile?.photo ?? null;
    const localMusic = {
      musicUrl: instance.state?.musicUrl || "",
      musicMode: instance.state?.musicMode || "",
      musicFileName: instance.state?.musicFileName || "",
      musicLibraryId: instance.state?.musicLibraryId || null,
      musicObjectUrl: instance.state?.musicObjectUrl || null,
      musicYoutubePlaying: false
    };
    const incoming = row?.state && typeof row.state === "object" ? row.state : {};
    instance.state = mergeDeep(instance.state, incoming);
    if (!instance.state.profile) instance.state.profile = {};
    instance.state.profile.photo = photo;
    Object.assign(instance.state, localMusic);
    ensureProfileState(state.user, incoming);
    const xp = await getCloudXp();
    if (xp !== null) instance.state.stats.xp = xp;
    state.revision = Number(row?.revision || 0);
    state.applyingRemote = true;
    try {
      instance.save();
      instance.startSession?.();
      instance.showApp?.();
      rememberCloudSnapshot(instance.state);
    } finally {
      state.applyingRemote = false;
    }
  }

  async function connectRealtime(userId) {
    if (state.channel) {
      try { await state.client.removeChannel(state.channel); } catch (_) {}
      state.channel = null;
    }
    state.channel = state.client
      .channel("workspace-live-" + userId)
      .on("postgres_changes", {
        event: "UPDATE",
        schema: "public",
        table: "user_workspaces",
        filter: "user_id=eq." + userId
      }, async payload => {
        const incomingRevision = Number(payload?.new?.revision || 0);
        if (!incomingRevision || incomingRevision <= state.revision || state.saveInFlight || state.saveTimer) return;
        try {
          const result = await state.client.from("user_workspaces")
            .select("state,revision,updated_at")
            .eq("user_id", userId)
            .maybeSingle();
          if (result.error) throw result.error;
          if (result.data && Number(result.data.revision) > state.revision) {
            const instance = app();
            const local = localSnapshot();
            await applyCloudWorkspace(result.data, local);
            state.revision = Number(result.data.revision);
            setStatus("online", "Perubahan dari perangkat lain telah diterapkan.");
            notify("Progres terbaru dari perangkat lain berhasil disinkronkan.", "success");
            instance.render?.();
          }
        } catch (error) {
          console.warn("Realtime update could not be applied:", error);
          setStatus("error", "Pembaruan real-time diterima, tetapi gagal dimuat. Gunakan Ambil data terbaru.");
        }
      })
      .subscribe(subscriptionStatus => {
        if (subscriptionStatus === "SUBSCRIBED") setStatus("online", "Terhubung ke cloud dan mendengarkan perubahan real-time.");
      });
  }

  async function connectUser(user) {
    if (!user?.id || !state.client) return;
    if (state.syncUserId === user.id && state.revision > 0 && state.user?.id === user.id) return;
    if (state.syncPromise && state.syncUserId === user.id) return state.syncPromise;
    state.syncUserId = user.id;
    state.syncPromise = (async () => {
      const instance = app();
      if (!instance?.state) throw new Error("Aplikasi belajar belum siap.");
      state.user = user;
      setStatus("connecting", "Memeriksa workspace akun…");
      const local = localSnapshot();
      ensureProfileState(user, local);

      const lookup = await state.client.from("user_workspaces")
        .select("state,revision,updated_at")
        .eq("user_id", user.id)
        .maybeSingle();
      if (lookup.error) throw lookup.error;

      const linkedUser = localStorage.getItem(LINKED_USER_KEY);
      if (lookup.data) {
        let useDevice = false;
        const baseline = localStorage.getItem(LAST_SYNC_SNAPSHOT_KEY);
        const localCloudSnapshot = JSON.stringify(cloudPayload(local));
        const localHasUnsyncedChanges = hasLocalProgress(local) && (
          linkedUser !== user.id || !baseline || localCloudSnapshot !== baseline
        );
        if (localHasUnsyncedChanges) {
          const backupKey = backupLocal(local);
          if (!backupKey) throw new Error("Cadangan lokal gagal dibuat. Sinkronisasi dihentikan agar progres perangkat tidak tertimpa; kosongkan ruang penyimpanan atau ekspor cadangan terlebih dahulu.");
          useDevice = window.confirm(
            "Akun online ini sudah memiliki data cloud.\n\nPilih OK untuk mengunggah data dari perangkat ini ke akun cloud (mengganti workspace cloud saat ini).\nPilih Batal untuk memakai data cloud; salinan data lokal tetap disimpan sebagai cadangan di browser ini."
          );
        }
        if (useDevice) {
          state.revision = Number(lookup.data.revision || 0);
          await saveWorkspaceNow();
          if (state.lastStatus === "conflict" || state.lastStatus === "error") throw new Error("Impor data perangkat tidak berhasil. Workspace cloud tidak diubah.");
          ensureProfileState(user, local);
        } else {
          await applyCloudWorkspace(lookup.data, local);
        }
      } else {
        if (hasLocalProgress(local)) {
          const backupKey = backupLocal(local);
          if (!backupKey) throw new Error("Cadangan lokal gagal dibuat. Impor cloud dihentikan agar progres perangkat tidak tertimpa; kosongkan ruang penyimpanan atau ekspor cadangan terlebih dahulu.");
        }
        await importLocalWorkspace(localSnapshot());
        const refreshed = await state.client.from("user_workspaces")
          .select("state,revision,updated_at")
          .eq("user_id", user.id)
          .maybeSingle();
        if (refreshed.error) throw refreshed.error;
        state.revision = Number(refreshed.data?.revision || state.revision || 1);
        rememberCloudSnapshot(instance.state);
      }

      localStorage.setItem(LINKED_USER_KEY, user.id);
      await connectRealtime(user.id);
      setStatus("online", "Akun terhubung. Progres tersimpan di cloud.");
      byId("onlineSignOut")?.classList.remove("hidden");
      byId("onlineSyncNow")?.classList.remove("hidden");
      const instanceAfter = app();
      instanceAfter.showApp?.();
      instanceAfter.navigate?.("dashboard", true);
      instanceAfter.render?.();
      closeModal();
    })().catch(error => {
      console.error("Online account connection failed:", error);
      setStatus("error", message(error));
      notify("Akun online belum tersambung: " + message(error), "danger");
      throw error;
    }).finally(() => {
      state.syncPromise = null;
    });
    return state.syncPromise;
  }

  async function signIn() {
    const email = byId("onlineAuthEmail")?.value.trim();
    const password = byId("onlineAuthPassword")?.value || "";
    if (!email || !password) { setStatus("error", "Isi email dan kata sandi."); return; }
    setStatus("connecting", "Memeriksa akun…");
    const result = await state.client.auth.signInWithPassword({ email, password });
    if (result.error) { setStatus("error", message(result.error)); notify(message(result.error), "danger"); return; }
    try {
      await connectUser(result.data.user || result.data.session?.user);
      notify("Berhasil masuk ke akun online.", "success");
    } catch (_) {}
  }

  async function signUp() {
    const email = byId("onlineAuthEmail")?.value.trim();
    const password = byId("onlineAuthPassword")?.value || "";
    const name = byId("onlineAuthName")?.value.trim();
    const className = byId("onlineAuthClass")?.value.trim();
    if (!email || !password || password.length < 8) { setStatus("error", "Isi email dan kata sandi minimal 8 karakter."); return; }
    if (!name) { setStatus("error", "Isi nama tampilan sebelum mendaftar."); return; }
    setStatus("connecting", "Membuat akun online…");
    const result = await state.client.auth.signUp({
      email,
      password,
      options: { data: { full_name: name, class_name: className }, emailRedirectTo: window.location.origin + "/" }
    });
    if (result.error) { setStatus("error", message(result.error)); notify(message(result.error), "danger"); return; }
    if (result.data.session?.user) {
      try {
        await connectUser(result.data.session.user);
        notify("Akun dibuat dan workspace cloud aktif.", "success");
      } catch (_) {}
    } else {
      setStatus("local", "Pendaftaran berhasil. Periksa email untuk verifikasi, lalu masuk di sini.");
      notify("Akun dibuat. Verifikasi email terlebih dahulu sebelum masuk.", "success");
    }
  }

  async function pullLatest() {
    if (!state.user) { setStatus("local", "Masuk ke akun online terlebih dahulu."); return; }
    const confirmPull = window.confirm("Ambil salinan workspace cloud terbaru dan terapkan ke perangkat ini? Data lokal saat ini akan tetap dibuatkan cadangan.");
    if (!confirmPull) return;
    const local = localSnapshot();
    backupLocal(local);
    setStatus("connecting", "Mengambil workspace terbaru…");
    const result = await state.client.from("user_workspaces")
      .select("state,revision,updated_at")
      .eq("user_id", state.user.id)
      .maybeSingle();
    if (result.error) { setStatus("error", message(result.error)); notify(message(result.error), "danger"); return; }
    if (!result.data) { setStatus("error", "Workspace cloud tidak ditemukan."); return; }
    await applyCloudWorkspace(result.data, local);
    setStatus("online", "Workspace cloud terbaru telah diterapkan.");
    notify("Data cloud berhasil dimuat.", "success");
  }

  async function disconnectCloud() {
    const instance = app();
    await saveWorkspaceNow();
    if (state.channel) {
      try { await state.client.removeChannel(state.channel); } catch (_) {}
      state.channel = null;
    }
    await state.client.auth.signOut();
    state.user = null;
    state.revision = 0;
    state.syncUserId = null;
    byId("onlineSignOut")?.classList.add("hidden");
    byId("onlineSyncNow")?.classList.add("hidden");
    setStatus("local", "Akun online diputuskan. Data lokal tetap tersedia di browser ini.");
    notify("Akun online diputuskan. Data lokal tidak dihapus.", "info");
    instance?.render?.();
  }

  function installSaveBridge() {
    const instance = app();
    if (!instance || instance.__onlineSaveBridgeInstalled) return;
    const originalSave = instance.save.bind(instance);
    instance.__onlineOriginalSave = originalSave;
    instance.save = function() {
      const result = originalSave();
      if (result && state.user && !state.applyingRemote) queueCloudSave();
      return result;
    };
    const originalLogout = instance.logout.bind(instance);
    instance.logout = async function() {
      await saveWorkspaceNow();
      if (state.channel) {
        try { await state.client.removeChannel(state.channel); } catch (_) {}
        state.channel = null;
      }
      try { await state.client.auth.signOut(); } catch (error) { console.warn("Cloud sign out failed:", error); }
      state.user = null;
      state.revision = 0;
      state.syncUserId = null;
      return originalLogout();
    };
    instance.__onlineSaveBridgeInstalled = true;
  }

  async function initialize() {
    ensureUi();
    installSaveBridge();
    if (!supabaseSdk?.createClient) {
      setStatus("error", "Pustaka Supabase gagal dimuat. Mode lokal tetap berjalan.");
      return;
    }
    state.client = supabaseSdk.createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
      auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true }
    });
    const authResult = await state.client.auth.getSession();
    if (authResult.error) {
      setStatus("error", message(authResult.error));
    } else if (authResult.data?.session?.user) {
      try { await connectUser(authResult.data.session.user); } catch (_) {}
    } else {
      setStatus("local", "Belum masuk. Progres saat ini hanya tersimpan di perangkat.");
    }
    state.client.auth.onAuthStateChange((event, session) => {
      if (event === "SIGNED_OUT") {
        state.user = null;
        state.revision = 0;
        state.syncUserId = null;
        if (state.channel) {
          state.client.removeChannel(state.channel).catch(() => {});
          state.channel = null;
        }
        setStatus("local", "Akun online tidak terhubung. Data lokal tetap tersedia.");
      } else if (session?.user && event === "SIGNED_IN") {
        setTimeout(() => connectUser(session.user).catch(() => {}), 0);
      }
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    initialize().catch(error => {
      console.error("Pembelajaran AI online initialization failed:", error);
      setStatus("error", message(error));
    });
  });

  window.PembelajaranOnlineAuth = {
    open: openModal,
    getStatus: () => state.lastStatus,
    syncNow: pullLatest,
    client: () => state.client
  };
})();