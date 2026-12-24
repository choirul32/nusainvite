import test from 'node:test';
import assert from 'node:assert/strict';
import { BARIS, berjendela, KOLOM, pola, PUNCAK } from '../app/(publik)/u/_template/menara-emas/pola.ts';

/* Permainan "Nyalakan kotanya" di template Menara Emas. */

test('menara emas: menara tengahnya simetris dan jendela di luar menara ditolak', () => {
  assert.equal(PUNCAK.length, KOLOM);
  /* Dua menara di sisinya sengaja berbeda tinggi. */
  const tengah = PUNCAK.slice(3, 14);
  assert.deepEqual(tengah, [...tengah].reverse());
  for (const [x, y] of [[-1, 5], [KOLOM, 5], [8, BARIS], [0, 0]]) assert.equal(berjendela(x, y), false);
  assert.equal(berjendela(8, 0), true);
});

test('menara emas: tiap pola tanpa huruf hanya menyalakan jendela yang ada', () => {
  for (let i = 0; i < 6; i++) {
    const s = pola(i, []);
    assert.ok(s.size > 40, `pola ${i}: ${s.size}`);
    for (const n of s) assert.ok(berjendela(n % KOLOM, Math.floor(n / KOLOM)), `pola ${i}: jendela ${n}`);
  }
});

test('menara emas: hati di tengah menara tetap simetris', () => {
  const s = pola(0, []);
  for (let y = 0; y < BARIS; y++) for (let x = 3; x <= 13; x++) assert.equal(s.has(y * KOLOM + x), s.has(y * KOLOM + 16 - x), `${x},${y}`);
});
