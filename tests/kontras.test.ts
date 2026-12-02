import test from 'node:test';
import assert from 'node:assert/strict';
import { hexKeRgb, luminans, rasioKontras, periksaPasangan } from '../lib/kontras.ts';

test('rasio kontras hitam-putih = 21:1, warna sama = 1:1', () => {
  assert.ok(Math.abs(rasioKontras('#000000', '#ffffff') - 21) < 0.01);
  assert.equal(Math.round(rasioKontras('#14233b', '#14233b') * 100) / 100, 1);
});

test('hex singkat dan panjang dibaca sama', () => {
  assert.deepEqual(hexKeRgb('#fff'), hexKeRgb('#ffffff'));
  assert.deepEqual(hexKeRgb('14233b'), { r: 20, g: 35, b: 59 });
  assert.throws(() => hexKeRgb('#xyz'));
});

test('luminans putih 1, hitam 0', () => {
  assert.ok(Math.abs(luminans(hexKeRgb('#ffffff')) - 1) < 0.001);
  assert.ok(luminans(hexKeRgb('#000000')) < 0.001);
});

test('semua pasangan warna UI lulus ambangnya', () => {
  for (const h of periksaPasangan()) {
    assert.ok(h.lulus, `${h.nama}: ${h.rasio} < ${h.minimum}`);
  }
});
