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
});
