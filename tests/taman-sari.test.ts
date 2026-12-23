import test from 'node:test';
import assert from 'node:assert/strict';
import { kunciDoa, kurva, pisahJam, susunLilin, TITIK, type Doa } from '../app/(publik)/u/_template/taman-sari/letak.ts';
import { selisihArah } from '../app/(publik)/u/_template/taman-sari/satwa.ts';

const doa = (n: number): Doa => ({ nama: `Tamu ${n}`, pesan: `Doa ${n}` });
/* Urut dari yang terbaru, seperti jawaban server. */
const deret = (n: number) => Array.from({ length: n }, (_, i) => doa(n - i));
const tempatUnik = (l: { titik: number }[]) => new Set(l.map((x) => x.titik)).size === l.length;

test('kolam kosong tetap berisi lilin hiasan', () => {
  const l = susunLilin([], []);
  assert.equal(l.length, 7);
  assert.ok(l.every((x) => x.doa === null) && tempatUnik(l));
});

test('doa baru menambah lilin tanpa memindahkan yang lama', () => {
  const awal = susunLilin(deret(2), []);
  assert.equal(awal.length, 7);
  const lanjut = susunLilin(deret(3), awal);
  assert.equal(lanjut.length, 8);
  assert.ok(tempatUnik(lanjut));
  for (const a of awal) assert.equal(lanjut.find((x) => x.kunci === a.kunci)?.titik, a.titik);
});

test('kolam penuh: hiasan diganti dulu, lalu doa terlama', () => {
  let l = susunLilin([], []);
  for (let n = 1; n <= 20; n++) {
    l = susunLilin(deret(n), l);
    assert.ok(l.length <= TITIK.length && tempatUnik(l), `n=${n}`);
    assert.ok(l.some((x) => x.kunci === kunciDoa(doa(n))), `doa terbaru ${n} harus tampil`);
  }
  assert.ok(l.every((x) => x.doa));
  assert.ok(!l.some((x) => x.kunci === kunciDoa(doa(8))));
});

test('doa kembar dari tamu yang sama cukup satu lilin', () => {
  assert.equal(susunLilin([doa(1), doa(1)], []).filter((x) => x.doa).length, 1);
});

test('kurva adegan dan jam', () => {
  assert.equal(kurva(-1, [0, 2], [1, 4]), 2);
  assert.equal(kurva(0.5, [0, 2], [1, 4]), 3);
  assert.equal(kurva(9, [0, 2], [1, 4]), 4);
  assert.deepEqual(pisahJam('09.00 WIB'), ['09.00', 'WIB']);
  assert.deepEqual(pisahJam('09.00'), ['09.00', '']);
});

test('koi berbelok lewat arah terpendek', () => {
  assert.ok(Math.abs(selisihArah(3, -3) - (2 * Math.PI - 6)) < 1e-9);
  assert.ok(Math.abs(selisihArah(-3, 3) + (2 * Math.PI - 6)) < 1e-9);
  assert.equal(selisihArah(1, 1), 0);
});
