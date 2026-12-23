import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { AMBANG, buatPetak, jariKuas, lintasanPenuh, porsi, sela, tandai } from '../app/(publik)/u/_template/cat-air/kuas.ts';

test('beberapa sapuan mencapai ambang, satu ketukan tidak', () => {
  const p = buatPetak(360, 740);
  const r = jariKuas(360, 740);
  tandai(p, { x: 180, y: 370 }, r);
  const sekali = porsi(p);
  assert.ok(sekali > 0 && sekali < 0.1);
  tandai(p, { x: 180, y: 370 }, r);
  assert.equal(porsi(p), sekali, 'mengusap tempat yang sama tidak menambah');
  for (const y of [100, 200, 300, 400, 500]) for (const t of sela({ x: 0, y }, { x: 360, y }, r * 0.35)) tandai(p, t, r);
  assert.ok(porsi(p) >= AMBANG);
});

test('sapuan otomatis menutup seluruh layar di HP dan desktop', () => {
  for (const [l, t] of [[320, 568], [360, 740], [1280, 800]]) {
    const p = buatPetak(l, t);
    const r = jariKuas(l, t);
    for (const k of lintasanPenuh(l, t, r)) tandai(p, k, r);
    assert.equal(porsi(p), 1, `${l}x${t}`);
  }
});

test('sela menjaga jarak titik dan mengabaikan geseran kecil', () => {
  assert.deepEqual(sela({ x: 0, y: 0 }, { x: 5, y: 0 }, 10), []);
  assert.deepEqual(sela({ x: 0, y: 0 }, { x: 25, y: 0 }, 10), [{ x: 10, y: 0 }, { x: 20, y: 0 }]);
});

test('berkas ilustrasi tetap ringan', () => {
  for (const n of ['atas', 'bawah', 'atas-sketsa', 'bawah-sketsa', 'pojok', 'ranting', 'kuas']) {
    assert.ok(fs.statSync(new URL(`../public/cat-air/${n}.webp`, import.meta.url)).size < 200 * 1024, n);
  }
});
