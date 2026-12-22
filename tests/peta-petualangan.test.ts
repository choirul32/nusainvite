import test from 'node:test';
import assert from 'node:assert/strict';
import { hitungXp, kelangkaan, susunBab, susunPeta, susunTitik, TITIK_UMUM } from '../app/(publik)/u/_template/peta-petualangan/data.ts';
import { contohProps } from '../app/(publik)/u/_template/contoh.ts';

const kosong = { tahun: '', judul: '', teks: '' };

test('titik peta selalu empat: kisah, kalimat umum, lalu kastil', () => {
  const t = susunTitik([{ tahun: 'September 2021', judul: 'Bertemu', teks: 'Di kampus.' }, kosong], '27 Des 2026', 'Gedung A');
  assert.equal(t.length, 4);
  assert.deepEqual(t[0], { label: '2021', judul: 'September 2021 · Bertemu', teks: 'Di kampus.' });
  assert.deepEqual(t[1], TITIK_UMUM[1]);
  assert.deepEqual(t[3], { label: 'GOAL', judul: '27 Des 2026 · Kastil Pelaminan', teks: 'Tujuan akhir: Gedung A.' });
  assert.equal(susunTitik([], '', '')[3].judul, 'Kastil Pelaminan');
});

test('bab kisah melewati momen kosong dan nomornya berurutan', () => {
  const b = susunBab([kosong, { tahun: '2020', judul: 'A', teks: '' }, { tahun: '', judul: '', teks: 'B' }]);
  assert.deepEqual(b.map((x) => x.nomor), ['Bab I · 2020', 'Bab II']);
});

test('XP tepat 100 di akhir, dengan atau tanpa bonus RSVP', () => {
  for (let n = 1; n <= 9; n++) {
    assert.equal(hitungXp(n, n, false, false), 100);
    assert.equal(hitungXp(n, n, true, false), 90);
    assert.equal(hitungXp(n, n, true, true), 100);
  }
  assert.equal(hitungXp(0, 9, false, true), 0);
});

test('kelangkaan relik mengikuti urutan', () => {
  assert.deepEqual([0, 1, 2, 3, 4].map(kelangkaan), ['legenda', 'biasa', 'langka', 'epik', 'biasa']);
});

test('stage tanpa data dilewati dan nomornya rapat', () => {
  const penuh = susunPeta(contohProps({ tamu: true, lengkap: true }));
  assert.deepEqual(penuh.stage.map((s) => s.no), penuh.stage.map((_, i) => i + 1));
  assert.match(penuh.versi, /^\d\d\.\d\d\.\d\d$/);
  const p = contohProps();
  p.sesi = [];
  p.acara.kisah = [];
  p.acara.galeri = [];
  const kunci = susunPeta(p).stage.map((s) => s.kunci);
  for (const k of ['kisah', 'lokasi', 'relik', 'rsvp'] as const) assert.ok(!kunci.includes(k), k);
  assert.equal(kunci.at(-1), 'tamat');
});
