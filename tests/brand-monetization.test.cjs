const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const home = fs.readFileSync('public/index.html', 'utf8');
const legacy = fs.readFileSync('public/legacy/index.html', 'utf8');
const privacy = fs.readFileSync('public/privacy.html', 'utf8');
const terms = fs.readFileSync('public/terms.html', 'utf8');
const about = fs.readFileSync('public/about.html', 'utf8');
const editorial = fs.readFileSync('public/editorial.html', 'utf8');
const readme = fs.readFileSync('README.md', 'utf8');
const worker = fs.readFileSync('cloudflare/worker.js', 'utf8');

test('public brand and creator credit use Pembelajaran AI / Narevv', () => {
  assert.match(home, /<title>Pembelajaran AI/);
  assert.match(legacy, /<title>Pembelajaran AI/);
  assert.match(legacy, /Narevv/);
  assert.match(about, /Narevv/);
  assert.match(legacy, /Winaxa/);
  assert.match(home, /Pembelajaran AI/);
  assert.match(home, /tutor AI generatif belum aktif/);
  assert.match(home, /mengekstrak kalimat informatif/);
  assert.doesNotMatch(legacy, /Desta Winaza/);
  // Legacy backup identifiers deliberately stay unchanged for existing exports.
  assert.match(legacy, /app:'Nexus TAV'/);
});

test('privacy, terms and editorial pages are linked and disclose staging limits', () => {
  for (const page of ['/privacy.html', '/terms.html', '/about.html', '/editorial.html']) {
    assert.ok(fs.existsSync(path.join('public', page.slice(1))), page + ' missing');
    assert.ok(home.includes(page), page + ' not linked from gateway');
  }
  assert.match(privacy, /Supabase/);
  assert.match(privacy, /Cloudflare/);
  assert.match(privacy, /Wikimedia Commons/);
  assert.match(privacy, /persetujuan orang tua/);
  assert.match(privacy, /tidak memasang Google Analytics, Meta Pixel, atau kode iklan/);
  assert.match(terms, /Pengguna di bawah 18 tahun/);
  assert.match(editorial, /atribusi/);
});

test('lesson visuals are dynamic, topic-driven and attributed', () => {
  assert.match(legacy, /searchCommonsVisuals\(query\)/);
  assert.match(legacy, /getLiveVisualSearchQuery\(subject, lesson\)/);
  assert.match(legacy, /iiprop: 'url\|extmetadata'/);
  assert.match(legacy, /LicenseShortName/);
  assert.match(legacy, /Artist\?\.value/);
  assert.match(legacy, /this\.isCommercialCommonsLicense\(license\)/);
  assert.match(legacy, /Pembuat:/);
  assert.match(legacy, /Lisensi:/);
  assert.match(legacy, /Periksa halaman & lisensi/);
  assert.match(legacy, /getVisualRefs\(subject, lesson\)/);
});

test('source index groups references by subject rather than mixing songs and images', () => {
  assert.match(legacy, /const subjectSections = this\.getAllSubjects\(\)/);
  assert.match(legacy, /Gambar kontekstual/);
  assert.doesNotMatch(legacy.slice(legacy.indexOf('renderSources() {'), legacy.indexOf('window.__NEXUS_ONLINE_AUTHENTICATED__')), /Spotify|Somebody's Pleasure/);
});

test('game center includes untimed challenge and 60-second sprint without direct XP awards', () => {
  assert.match(legacy, /startGame\(mode = 'challenge'\)/);
  assert.match(legacy, /timeLeft: sprint \? 60 : null/);
  assert.match(legacy, /data-game-mode="sprint"/);
  assert.match(legacy, /Maksimal 20 soal/);
  assert.match(legacy, /this\.gameTimerInterval = setInterval/);
  assert.match(legacy, /game\.mode === 'sprint'/);
});

test('Music Studio uses HTTPS official embeds, legal music guidance and visible player sizing', () => {
  assert.match(legacy, /parsed\.protocol !== 'https:'/);
  assert.match(legacy, /youtube-nocookie\.com\/embed/);
  assert.match(legacy, /music-youtube-active/);
  assert.match(legacy, /music-youtube-mini\{width:320px;height:200px/);
  assert.match(legacy, /YouTube Audio Library/);
  assert.match(legacy, /ambientToggleBtn/);
  assert.match(legacy, /ambientVolume/);
  assert.doesNotMatch(legacy, /width:1px!important;height:1px!important/);
  assert.match(legacy, /File tidak diunggah ke server/);
});

test('advertising scripts have not been loaded ahead of privacy and age gates', () => {
  assert.doesNotMatch(home + legacy, /googlesyndication|adsbygoogle|pagead2\.googlesyndication/);
  assert.match(readme, /parental\/guardian consent handling/);
  assert.match(readme, /privacy-aware ad consent flow/);
});

test('staging Worker serves public trust pages and keeps workers.dev noindexed', () => {
  const marker = 'const ASSETS = Object.freeze(';
  const mapStart = worker.indexOf(marker);
  assert.notEqual(mapStart, -1, 'ASSETS map missing');
  const braceStart = worker.indexOf('{', mapStart + marker.length);
  const mapEnd = worker.indexOf('\n});', braceStart);
  assert.ok(braceStart > mapStart && mapEnd > braceStart, 'ASSETS map bounds missing');
  const assets = JSON.parse(worker.slice(braceStart, mapEnd + 2).trim());
  for (const route of ['/about.html', '/privacy.html', '/terms.html', '/editorial.html', '/legal.css', '/favicon.svg']) {
    assert.ok(assets[route], route + ' missing from Worker routes');
    const relativePath = assets[route].startsWith('/') ? assets[route].slice(1) : assets[route];
    assert.ok(fs.existsSync(relativePath), assets[route] + ' missing from repository');
  }
  assert.match(worker, /headers\.set\("X-Robots-Tag", "noindex, nofollow"\)/);
  assert.match(worker, /svg: "image\/svg\+xml"/);
});
