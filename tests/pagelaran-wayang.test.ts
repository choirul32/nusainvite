import test from 'node:test';
import assert from 'node:assert/strict';
import { BABAK_UMUM, hariPasaran, pasaran, susunBabak, susunWayang } from '../app/(publik)/u/_template/pagelaran-wayang/data.ts';
import { kf } from '../app/(publik)/u/_template/pagelaran-wayang/gerak-panggung.ts';
import { contohProps } from '../app/(publik)/u/_template/contoh.ts';

test('pasaran Jawa: patokan dan tanggal yang diketahui', () => {
  assert.equal(pasaran(1945, 8, 17), 'Legi');
  assert.equal(pasaran(1945, 8, 18), 'Pahing');
  assert.equal(pasaran(1945, 8, 12), 'Legi');
  assert.equal(pasaran(1900, 1, 1), pasaran(1900, 1, 6));
});

test('hari + pasaran memakai tanggal di zona sesi', () => {
  // 23.30 WIB 28 Mei = 29 Mei di WITA.
  const s = { mulai: '2027-05-28T16:30:00Z', zona: 'Asia/Makassar' } as Parameters<typeof hariPasaran>[0];
  assert.equal(hariPasaran(s), `Sabtu ${pasaran(2027, 5, 29)}, 29 Mei 2027`);
});

test('babak: Kisah 1-4 dipakai, sisanya kalimat umum', () => {
  const b = susunBabak([
    { tahun: '2019', judul: 'Bertemu', teks: 'Di kampus.' },
    { tahun: '', judul: '', teks: '' },
    { tahun: '', judul: '', teks: 'Tanpa judul.' },
  ]);
  assert.equal(b.length, 4);
  assert.deepEqual(b[0], { tahun: '2019', judul: 'Bertemu', teks: 'Di kampus.' });
  assert.deepEqual(b[1], BABAK_UMUM[1]);
  assert.deepEqual(b[2], { tahun: '', judul: BABAK_UMUM[2].judul, teks: 'Tanpa judul.' });
  assert.deepEqual(b[3], BABAK_UMUM[3]);
  assert.deepEqual(susunBabak([]), [...BABAK_UMUM]);
});

test('susunWayang dari data contoh: panggung terisi, maksimal 3 waktu', () => {
  const d = susunWayang(contohProps({ tamu: true, lengkap: true }));
  assert.ok(d.panggung);
  assert.match(d.panggung.hari, /^\p{L}+ (Legi|Pahing|Pon|Wage|Kliwon), /u);
  assert.ok(d.panggung.waktu.length >= 1 && d.panggung.waktu.length <= 3);
  assert.equal(d.babak.length, 4);
  assert.equal(d.mulai.length, contohProps().sesi.length);
});

test('susunWayang tanpa sesi: panggung null', () => {
  const p = contohProps();
  p.sesi = [];
  assert.equal(susunWayang(p).panggung, null);
});

test('kf: interpolasi halus dan dijepit di ujung', () => {
  assert.equal(kf(-1, [0, 0], [1, 10]), 0);
  assert.equal(kf(2, [0, 0], [1, 10]), 10);
  assert.equal(kf(0.5, [0, 0], [1, 10]), 5);
  assert.equal(kf(0.75, [0, 0], [0.5, 10], [1, 0]), 5);
});
