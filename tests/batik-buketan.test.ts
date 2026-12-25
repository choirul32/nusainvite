import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { BUNGA_DOA, DOA, KISAH, TOSKA } from '../app/(publik)/u/_template/batik-buketan/aset.ts';
import { PEWARNA, USUL } from '../app/(publik)/u/_template/batik-buketan/kain-colet.ts';

test('batik-buketan: tiap gambar berwarna punya pasangan garis malam dengan rasio yang sama', () => {
  for (const { k, g } of [...KISAH, DOA]) {
    for (const x of [k, g]) assert.ok(existsSync(`public${x.src}`), x.src);
    assert.ok(Math.abs(k.w / k.h - g.w / g.h) < 0.005, k.src);
  }
  for (const kain of ['toska', 'kuning', 'pink', 'biru', 'mengkudu', 'hijau', 'jingga']) for (const x of ['k', 'g']) assert.ok(existsSync(`public/batik-buketan/${x}-${kain}.webp`), `${x}-${kain}`);
  assert.ok(existsSync(`public${TOSKA.src}`));
});

test('batik-buketan: usulan warna colet dan letak bunga doa berada di dalam batasnya', () => {
  assert.equal(USUL.length, 62);
  assert.ok(USUL.every((i) => i >= 0 && i < PEWARNA.length));
  assert.ok(BUNGA_DOA.every(([x, y]) => x > 0.2 && x < 0.8 && y > 0.1 && y < 0.9));
});
