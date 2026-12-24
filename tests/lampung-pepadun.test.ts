import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { PEPADUN } from '../app/(publik)/u/_template/lampung/adat.ts';
import { propsDemoPepadun } from '../app/(publik)/u/_template/lampung/demo.ts';
import { bagiBaris, motifTeks, rapikan } from '../app/(publik)/u/_template/lampung/huruf.ts';
import { BARIS_KAIN, KOLOM_KAIN, susunKainTamu } from '../app/(publik)/u/_template/lampung/kain-tamu.ts';
import { WAKTU, WAKTU_SINGKAT } from '../app/(publik)/u/_template/lampung/linimasa.ts';
import { ketupat, medali, pucukRebung, SISI_MEDALI } from '../app/(publik)/u/_template/lampung/motif.ts';
import { susunKain, urutkan } from '../app/(publik)/u/_template/lampung/sulam.ts';

test('huruf sulam: diakritik dilepas, karakter asing dibuang, baris tidak melebihi batas', () => {
  assert.equal(rapikan(' Siti  Aïsyah 😀 & José '), 'SITI AISYAH & JOSE');
  assert.equal(rapikan('محمد'), '');
  for (const n of ['Bapak Muhammad Abdurrahman Kusumanegara', 'Abdurrahmankusumanegarawijaya', 'Ani', '']) {
    const b = bagiBaris(n, 14, 3);
    assert.ok(b.length <= 3 && b.every((x) => x.length > 0 && x.length <= 14), n);
  }
  assert.deepEqual(motifTeks('I')[0], '.###.');
});

test('kain tamu: semua tusukan di dalam kain, nama tidak menimpa motif', () => {
  for (const tamu of ['Budi Santoso', 'Bapak Muhammad Abdurrahman Kusumanegara', 'محمد', '']) {
    const { dasar, nama } = susunKainTamu('Christabella & Muhammad Alexandrian', tamu);
    const isi = new Set(dasar.map((t) => `${t.x},${t.y}`));
    for (const t of [...dasar, ...nama]) assert.ok(t.x >= 0 && t.x < KOLOM_KAIN && t.y >= 0 && t.y < BARIS_KAIN);
    for (const t of nama) assert.ok(!isi.has(`${t.x},${t.y}`), `${tamu} ${t.x},${t.y}`);
  }
});

test('motif setangkup, medali tetap untuk kunci yang sama dan berbeda antar tamu', () => {
  for (const m of [pucukRebung(14), ketupat(5)]) for (const b of m) for (let x = 1; x < b.length; x++) assert.equal(b[x], b[b.length - x]);
  const m = medali('Alya');
  assert.equal(m.length, SISI_MEDALI);
  assert.deepEqual(m, [...m].reverse());
  assert.deepEqual(m, medali('Alya'));
  const unik = new Set(Array.from({ length: 40 }, (_, i) => medali(`Tamu ${i}`).join('')));
  assert.ok(unik.size >= 36, String(unik.size));
});

test('sulaman tirai dimulai dari tengah dan tidak kehilangan tusukan', () => {
  const t = susunKain([pucukRebung(16)], 40, 90);
  const u = urutkan(t, 90);
  assert.equal(u.length, t.length);
  assert.ok(u[0].x < 10 && Math.abs(u[0].y - 45) < 15);
});

test('linimasa: urut dan durasi pembuka 7-9 detik, versi singkat di bawah 3 detik', () => {
  for (const w of [WAKTU, WAKTU_SINGKAT]) {
    const n = [w.sulam, w.buka, w.pesta, w.puncak, w.mempelai, w.nama, w.selesai];
    assert.deepEqual(n, [...n].sort((a, b) => a - b));
  }
  assert.ok(WAKTU.selesai >= 7000 && WAKTU.selesai <= 9000 && WAKTU_SINGKAT.selesai < 3000);
});

test('semua gambar panggung dan foto demo ada di public/', () => {
  const { tautan, acara } = propsDemoPepadun();
  const foto = [...['p1', 'p2', 'm1', 'm2', 'sampul'].map((s) => tautan.foto(s as Parameters<typeof tautan.foto>[0])), ...acara.galeri.map((_, i) => tautan.foto('galeri', i))];
  for (const f of [PEPADUN.siger, ...PEPADUN.penari, ...PEPADUN.payung].map((g) => g.src).concat(foto)) assert.ok(existsSync(`public${f}`), f);
});
