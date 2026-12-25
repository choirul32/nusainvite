import test from 'node:test';
import assert from 'node:assert/strict';
import { acak, sebar } from '../app/(publik)/u/_template/herbarium/huruf.ts';

/* Huruf dari bunga pres (template Herbarium): bunganya harus tinggal di dalam huruf dan tidak bertumpuk. */
const dalam = (x: number, y: number) => (x > 20 && x < 60 && y > 10 && y < 90 ? 1 : 0);

test('bunga hanya disebar di dalam bentuk huruf, rapat, dan berjarak', () => {
  const b = sebar(dalam, 100, 100, 6, 11);
  assert.ok(b.length > 45, `terlalu jarang: ${b.length}`);
  for (const x of b) { assert.equal(dalam(x.x, x.y), 1); assert.ok(x.k >= 0 && x.k <= 8); }
  for (let i = 0; i < b.length; i++) for (let j = 0; j < i; j++) assert.ok(Math.hypot(b[i].x - b[j].x, b[i].y - b[j].y) >= 6);
});

test('benih yang sama memberi susunan yang sama', () => {
  assert.deepEqual(sebar(dalam, 100, 100, 7, 3), sebar(dalam, 100, 100, 7, 3));
  assert.notDeepEqual(sebar(dalam, 100, 100, 7, 3), sebar(dalam, 100, 100, 7, 4));
  const r = acak(9);
  for (let i = 0; i < 500; i++) { const v = r(); assert.ok(v >= 0 && v < 1); }
});
