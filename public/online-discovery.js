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
  const observer = new MutationObserver(() => { addMusicSearch(); addReferenceSearch(); });
  observer.observe(document.documentElement, { childList: true, subtree: true });
  document.addEventListener("DOMContentLoaded", () => { addMusicSearch(); addReferenceSearch(); });
  window.PembelajaranOnlineDiscovery = { openYouTubeSearch, loadCommonsImages };
})();
