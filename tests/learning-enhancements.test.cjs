const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const source = fs.readFileSync(path.join(process.cwd(), 'public/learning-enhancements.js'), 'utf8');
const app = fs.readFileSync(path.join(process.cwd(), 'public/legacy/index.html'), 'utf8');

test('Semester 2 and TAV learning enhancements are wired into the legacy app', () => {
  assert.match(app, /learning-enhancements\.js/);
  assert.match(app, /NexusLearningEnhancements\?\.install\(app, AudioAmbient\)/);
  for (const id of ['s2-ppkn','s2-bindo','s2-binggris','s2-mtk','s2-sejarah','s2-pabp','s2-informatika','s2-pjok','s2-pipas','tav-s2-fase-e','ensiklopedia-komponen']) {
    assert.ok(source.includes('"' + id + '"'), 'missing course ' + id);
  }
  for (const item of ['Resistor','Kapasitor Elektrolit','Induktor','Dioda Penyearah','Transistor BJT','MOSFET','Relay','Op-Amp','Sekering (Fuse)','Transformator','Kristal dan Resonator','Speaker','Mikrofon','Saklar (Switch)','Konektor','Fotodioda','Optokopler','IC Logika Digital','Breadboard (Papan Rakit)','PCB (Printed Circuit Board)','Buzzer','Motor DC','Motor Servo','Sensor Ultrasonik','Sensor Hall','Sensor Suhu Digital','Mikrokontroler','IC Timer 555','Regulator Switching (Buck/Boost)','Baterai dan Sel','Sekering Resettable PTC','Varistor (MOV)','Potensiometer Audio','Jack Audio TRS/TRRS','Antena','Kamera/Modul Image Sensor']) {
    assert.ok(source.includes(item), 'missing encyclopedia entry ' + item);
  }
  assert.match(source, /renderDashboard\s*=/);
  assert.match(source, /renderProfile\s*=/);
  assert.match(source, /setPersistentLocalMusic\s*=/);
  assert.match(source, /data-view="semester2"/);
  assert.ok(source.includes('app.restoreSavedMusicIfAvailable = async function'));
  assert.ok(source.includes('sd-sma/matematika/fase-e'));
  assert.ok(source.includes('smk/dasar-dasar-teknik-elektronika'));
  assert.ok(source.includes('smk/teknik-audio-video'));
  assert.ok(source.includes('Fase F • Konsentrasi Teknik Audio Video • XI–XII'));
  assert.ok(source.includes('Fase E • Kelas X SMK'));
  assert.ok(source.includes('s2-pjok'));
  assert.ok(source.includes('getVerifiedQuizStreak'));
  assert.ok(source.includes('Asia/Jakarta'));
  for (const lesson of ['Negara Kesatuan Republik Indonesia dan Desentralisasi','Hak Asasi Manusia dan Perlindungan Martabat','Teks Eksposisi dan Argumentasi Berbasis Bukti','Presentasi dan Diskusi Kritis','Giving Instructions and Safety Advice','Recount: Reporting a Past Activity','Barisan dan Deret Aritmetika','Trigonometri pada Segitiga Siku-siku','Pergerakan Nasional dan Perubahan Strategi','Proklamasi dan Pembentukan Negara','Amanah, Adil, dan Tanggung Jawab dalam Kehidupan','Tabayyun dan Etika Informasi','Perencanaan Kebugaran dan Prinsip FITT','Sportivitas, Kerja Sama, dan Strategi Permainan','Data, Representasi, dan Kualitas Informasi','Keamanan Akun dan Privasi Digital','Perubahan Lingkungan dan Pencemaran','Energi, Teknologi, dan Dampak Sosial','Besaran Listrik, Hukum Ohm, dan Daya','Rangkaian Seri, Paralel, dan Pembacaan Skema','Datasheet, Identifikasi, dan ESD','Wawasan Industri Elektronika, Industri 4.0, dan Siklus Produk','Perkakas Tangan, Pembuatan PCB, dan Budaya 5R','Dasar Teknik Digital dan Sistem Bilangan','Gerbang Logika, Aljabar Boolean, dan Karnaugh Map','Flip-Flop, Diagram Waktu, dan Mesin Listrik Dasar']) {
    assert.ok(source.includes(lesson), 'missing course expansion ' + lesson);
  }
  assert.match(source, /app\.playMusicUrl = async function/);
  assert.match(source, /nexaVerifiedSummaryBridge/);
  assert.match(source, /data-verified-summary/);
});

test('online media additions use official YouTube embeds, playlist URLs and no-scraping search', () => {
  assert.match(source, /NEXA_ONLINE_MEDIA_PHASE_2/);
  assert.match(source, /music\.youtube\.com/);
  assert.match(source, /getYouTubePlaylistId\s*=\s*function/);
  assert.match(source, /embed\/videoseries/);
  assert.match(source, /autoplay:\s*"0"/);
  assert.match(source, /musicSearchYoutube/);
  assert.match(source, /musicSearchYtMusic/);
  assert.match(source, /music\.youtube\.com\/search\?q=/);
  assert.match(source, /youtube\.com\/results\?search_query=/);
  assert.match(source, /min-width:200px/);
  assert.match(source, /height:200px/);
  assert.match(source, /AbortController/);
  assert.match(source, /6 \* 60 \* 60 \* 1000/);
  assert.match(source, /await Promise\.all\(\[worker\(\), worker\(\)\]\)/);
  assert.match(source, /getLiveVisualSearchQuery\s*=\s*function/);
  assert.match(source, /searchAliases/);
  assert.match(source, /learningVideoSearch/);
  assert.match(source, /isCommercialCommonsLicense\(license\)/);
});
