import test from 'node:test';
import assert from 'node:assert/strict';
import { MOTIF } from '../app/(publik)/u/_template/dinding-bunga/motif.ts';
import { medan, petaJarak } from '../app/(publik)/u/_template/dinding-bunga/sobek.ts';

/* Sobekan kertas dinding: pembuka, sampul, dan bingkai foto harus memakai lubang yang sama. */
const LUBANG = { kiri: 40, kanan: 46, atas: 90, bawah: 200, benih: 23 };

test('dinding-bunga: tengah lubang bolong, tepi kotak tetap berkertas, benih sama = hasil sama', () => {
  const [w, h] = [390, 844];
  const m = medan(w, h, LUBANG);
  assert.ok(m.jarak[360 * w + 195] < -20, 'tengah harus bolong');
  assert.ok(m.jarak[(h - 5) * w + 195] > 20, 'bawah harus masih berkertas');
  for (const [x, y] of [[0, 0], [w - 1, 0], [0, h - 1], [w - 1, h - 1]]) assert.ok(m.jarak[y * w + x] > 0, `pojok ${x},${y}`);
  assert.deepEqual(m.jarak.slice(120 * w, 121 * w), medan(w, h, LUBANG).jarak.slice(120 * w, 121 * w));
  assert.equal(petaJarak(m).length, w * h * 4);
});

test('dinding-bunga: bunga timbul muat di lembarnya dan berada di dalam satu ulangan motif', () => {
  for (const [k, m] of Object.entries(MOTIF)) for (const [x, y, l, t, s] of m.mekar) {
    assert.ok(x >= 0 && x < m.w && y >= 0 && y < m.h, k);
    assert.ok(s + l <= m.lw + 2 && t <= m.lh + 1, k);
  }
});
