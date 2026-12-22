/* Pembelajaran AI V3 — user-triggered online discovery
 * YouTube search opens official search pages; playback stays in YouTube's official embed/player.
 * Reference images are fetched on demand from Wikimedia Commons and rendered with source/license metadata.
 */
(() => {
  "use strict";
  const esc = value => String(value ?? "").replace(/[&<>"]/g, ch => ({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;" }[ch]));
  const safeTopic = value => String(value || "").replace(/\s+/g, " ").trim().slice(0, 180);
  const openYouTubeSearch = query => {
    const q = safeTopic(query);
    if (!q) return;
    window.open("https://www.youtube.com/results?search_query=" + encodeURIComponent(q), "_blank", "noopener,noreferrer");
  };

  // Same-origin lesson search bridge: queries stay in the app and are not sent to third parties.
  function addSearchUI() {
    const frame = document.getElementById("legacyFrame");
    if (!frame || document.getElementById("onlineLessonSearch")) return;
    const host = document.createElement("section");
    host.id = "onlineLessonSearch";
    host.className = "rounded-2xl border border-sky-500/20 bg-sky-500/5 p-4 my-3";
    host.innerHTML = '<label for="onlineLessonQuery" class="font-semibold text-white"><i class="fa-solid fa-book-open text-sky-300 mr-2"></i>Cari materi di website</label><p class="text-xs text-slate-400 mt-1">Cari mapel, judul pelajaran, ringkasan, dan kata kunci dari materi yang tersedia. Pencarian lokal tetap dapat dipakai tanpa internet.</p><div class="music-url-row mt-3"><input id="onlineLessonQuery" class="music-url-input" placeholder="Contoh: hukum Ohm, eksponen, pencemaran..." autocomplete="off"><button id="onlineLessonSearchBtn" class="search-ref-btn"><i class="fa-solid fa-magnifying-glass"></i> Cari materi</button></div><div id="onlineLessonResults" class="mt-3 text-sm text-slate-300" aria-live="polite"></div>';
    const parent = frame.parentElement;
    if (parent?.parentNode) parent.parentNode.insertBefore(host, parent);
    const run = () => {
      const query = safeTopic(host.querySelector("#onlineLessonQuery").value);
      const output = host.querySelector("#onlineLessonResults");
      if (query.length < 2) { output.textContent = "Masukkan minimal 2 karakter."; return; }
      const requestId = "search-" + Date.now() + "-" + Math.random().toString(36).slice(2, 8);
      output.textContent = "Mencari materi…";
      const handler = event => {
        if (event.origin !== location.origin || event.source !== frame.contentWindow || event.data?.type !== "nexus-tav:search-result" || event.data?.requestId !== requestId) return;
        window.removeEventListener("message", handler);
        if (!event.data.ok) { output.textContent = "Pencarian gagal."; return; }
        const results = Array.isArray(event.data.results) ? event.data.results : [];
        if (!results.length) { output.textContent = "Belum ada hasil. Coba istilah lain atau periksa materi yang tersedia."; return; }
        output.innerHTML = '<div class="space-y-2">' + results.map(item => '<a class="block rounded-xl border border-slate-700 p-3 hover:bg-white/5" href="#" data-subject="' + esc(item.subjectId) + '" data-lesson="' + esc(item.id) + '"><span class="text-[10px] uppercase tracking-wider text-sky-300">' + esc(item.type) + '</span><div class="font-semibold text-white">' + esc(item.title) + '</div><div class="text-xs text-slate-400 mt-1">' + esc(item.subjectTitle || "") + '</div><div class="text-xs text-slate-500 mt-1">' + esc(item.excerpt || "") + '</div></a>').join("") + '</div>';
        output.querySelectorAll("a[data-subject]").forEach(link => link.addEventListener("click", event => {
          event.preventDefault();
          const openRequestId = "open-" + Date.now() + "-" + Math.random().toString(36).slice(2, 8);
          const status = document.createElement("p");
          status.className = "text-xs text-sky-200 mt-2";
          status.textContent = "Membuka materi di aplikasi belajar…";
          output.appendChild(status);
          const onOpenResult = event => {
            if (event.origin !== location.origin || event.source !== frame.contentWindow ||
                event.data?.type !== "nexus-tav:open-search-result-result" ||
                event.data?.requestId !== openRequestId) return;
            window.removeEventListener("message", onOpenResult);
            status.textContent = event.data.ok
              ? "Materi berhasil dibuka: " + safeTopic(event.data.subjectTitle || "Mapel terkait") + "."
              : "Gagal membuka materi: " + safeTopic(event.data.error || "Kesalahan tidak diketahui");
          };
          window.addEventListener("message", onOpenResult);
          frame.contentWindow?.postMessage({
            type: "nexus-tav:open-search-result",
            requestId: openRequestId,
            subjectId: link.dataset.subject,
            lessonId: link.dataset.lesson
          }, location.origin);
          setTimeout(() => {
            if (status.textContent === "Membuka materi di aplikasi belajar…") {
              window.removeEventListener("message", onOpenResult);
              status.textContent = "Aplikasi belajar belum mengonfirmasi pembukaan materi. Coba muat ulang halaman.";
            }
          }, 7000);
        });
      };
      frame.contentWindow?.postMessage({ type: "nexus-tav:search-request", requestId, query }, location.origin);
      setTimeout(() => { if (output.textContent === "Mencari materi…") output.textContent = "Pencarian belum merespons. Pastikan aplikasi belajar sudah dimuat."; }, 7000);
    };
    host.querySelector("#onlineLessonSearchBtn").addEventListener("click", run);\n    const searchInput = host.querySelector("#onlineLessonQuery");\n    searchInput.addEventListener("input", () => { if (!searchInput.value.trim()) host.querySelector("#onlineLessonResults").textContent = ""; });
    host.querySelector("#onlineLessonQuery").addEventListener("keydown", event => { if (event.key === "Enter") run(); });
  }

  function addMusicSearch() {
    const overlay = document.getElementById("musicStudioOverlay");
    if (!overlay || overlay.querySelector("#onlineMusicSearch")) return;
    const block = document.createElement("section");
    block.id = "onlineMusicSearch";
    block.className = "mt-5 rounded-[24px] border border-red-500/20 bg-red-500/5 p-5";
    block.innerHTML = '<div class="font-semibold text-white"><i class="fa-brands fa-youtube text-red-400 mr-2"></i>Temukan musik dari YouTube</div><p class="text-xs text-slate-400 mt-1 mb-3">Cari lagu/playlist di YouTube. Pilih hasil resmi, lalu tempel tautannya ke kolom Putar URL untuk menyimpan ke library. Tidak mengunduh audio atau melewati iklan/pembatasan YouTube.</p><div class="music-url-row"><input id="onlineMusicQuery" class="music-url-input" placeholder="Cari: instrumental fokus, lo-fi, lagu..." autocomplete="off"><button id="onlineMusicSearchBtn" class="search-ref-btn"><i class="fa-solid fa-magnifying-glass"></i> Cari di YouTube</button></div>';
    const urlBlock = overlay.querySelector("#musicUrlInput")?.closest(".mt-5");
    if (urlBlock?.parentNode) urlBlock.parentNode.insertBefore(block, urlBlock.nextSibling);
    block.querySelector("#onlineMusicSearchBtn").addEventListener("click", () => openYouTubeSearch(block.querySelector("#onlineMusicQuery").value));
    block.querySelector("#onlineMusicQuery").addEventListener("keydown", e => { if (e.key === "Enter") openYouTubeSearch(e.currentTarget.value); });
  }
  async function loadCommonsImages(card) {
    const title = safeTopic(card.querySelector(".caption .font-semibold")?.textContent || card.querySelector("img")?.alt || document.title);
    const existing = card.querySelector(".online-reference-results");
    if (existing) { existing.hidden = !existing.hidden; return; }
    const results = document.createElement("div");
    results.className = "online-reference-results mt-3";
    results.innerHTML = '<p class="text-xs text-slate-400">Mencari gambar relevan di Wikimedia Commons…</p>';
    card.appendChild(results);
    const query = title + " educational diagram";
    try {
      const endpoint = "https://commons.wikimedia.org/w/api.php?action=query&format=json&origin=*&generator=search&gsrsearch=" + encodeURIComponent(query) + "&gsrnamespace=6&gsrlimit=6&prop=imageinfo&iiprop=url|extmetadata&iiurlwidth=480";
      const response = await fetch(endpoint, { headers: { "Accept": "application/json" } });
      if (!response.ok) throw new Error("HTTP " + response.status);
      const data = await response.json();
      const pages = Object.values(data.query?.pages || {}).filter(p => p.imageinfo?.[0]?.thumburl && p.imageinfo?.[0]?.descriptionurl);
      if (!pages.length) { results.innerHTML = '<p class="text-xs text-slate-400">Tidak ditemukan gambar. Coba kata kunci lebih pendek.</p>'; return; }
      results.innerHTML = '<div class="grid sm:grid-cols-2 gap-3">' + pages.map(p => {
        const info = p.imageinfo[0], meta = info.extmetadata || {};
        const license = meta.LicenseShortName?.value || meta.UsageTerms?.value || "Lisensi lihat laman sumber";
        const name = p.title.replace(/^File:/, "");
        return '<article class="rounded-xl border border-slate-700 bg-slate-900/60 p-3"><a href="' + esc(info.descriptionurl) + '" target="_blank" rel="noopener noreferrer"><img loading="lazy" src="' + esc(info.thumburl) + '" alt="' + esc(name) + '" class="w-full max-h-48 object-contain rounded-lg bg-slate-950"><div class="text-sm text-slate-200 font-semibold mt-2">' + esc(name) + '</div></a><div class="text-[11px] text-slate-500 mt-1">Wikimedia Commons • ' + esc(license) + '</div><a class="search-ref-btn mt-2" href="' + esc(info.descriptionurl) + '" target="_blank" rel="noopener noreferrer">Periksa sumber & atribusi</a></article>';
      }).join("") + '</div><p class="text-[11px] text-amber-200/70 mt-2">Gambar berasal dari pencarian Commons, belum tentu cocok sempurna dengan materi. Periksa halaman sumber, lisensi, atribusi, dan kecocokan sebelum digunakan.</p>';
    } catch (error) {
      results.innerHTML = '<p class="text-xs text-amber-200">Pencarian online gagal (' + esc(error.message) + '). Periksa koneksi atau buka pencarian gambar manual.</p><a class="search-ref-btn mt-2" href="https://commons.wikimedia.org/wiki/Special:MediaSearch?type=image&search=' + encodeURIComponent(title) + '" target="_blank" rel="noopener noreferrer">Buka Wikimedia Commons</a>';
    }
  }
  function addReferenceSearch() {
    document.querySelectorAll(".visual-ref").forEach(card => {
      if (card.querySelector(".online-reference-btn")) return;
      const caption = card.querySelector(".caption");
      if (!caption) return;
      const button = document.createElement("button");
      button.type = "button";
      button.className = "search-ref-btn mt-3 online-reference-btn";
      button.innerHTML = '<i class="fa-solid fa-images"></i> Cari gambar online yang relevan';
      button.addEventListener("click", () => loadCommonsImages(card));
      caption.appendChild(button);
    });
  }
  const observer = new MutationObserver(() => { addMusicSearch(); addReferenceSearch(); addSearchUI(); });
  observer.observe(document.documentElement, { childList: true, subtree: true });
  document.addEventListener("DOMContentLoaded", () => { addMusicSearch(); addReferenceSearch(); addSearchUI(); });
  window.PembelajaranOnlineDiscovery = { openYouTubeSearch, loadCommonsImages };
})();
