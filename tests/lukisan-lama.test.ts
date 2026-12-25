import test from 'node:test';
import assert from 'node:assert/strict';
import { RANGKAI } from '../app/(publik)/u/_template/lukisan-lama/aset.ts';
import { acak, jalurSapu } from '../app/(publik)/u/_template/lukisan-lama/kusam.ts';

/* Hitungan Lukisan Lama yang tidak butuh kanvas. */

test('lukisan-lama: jalur kapas menyentuh seluruh lukisan dan tidak melompat', () => {
  const [w, h, lajur] = [300, 280, 5];
  const kena = new Set<string>();
  let lalu = jalurSapu(0, w, h, lajur);
  for (let i = 0; i <= 600; i++) {
    const [x, y] = jalurSapu(i / 600, w, h, lajur);
    assert.ok(x >= 0 && x <= w && y >= 0 && y <= h, `keluar di ${i}`);
    assert.ok(Math.hypot(x - lalu[0], y - lalu[1]) < h / lajur, `melompat di ${i}`);
    kena.add(`${Math.floor((x / w) * 4)}:${Math.floor((y / h) * lajur)}`);
    lalu = [x, y];
  }
  assert.ok(kena.size >= 4 * lajur - 2, `hanya ${kena.size} petak`);
});

test('lukisan-lama: rangkaian pembuka di tengah layar dan di atas kartu nama', () => {
  assert.deepEqual([...RANGKAI].map((r) => r.i).sort(), [0, 1, 2, 3]);
  for (const r of RANGKAI) { assert.ok(Math.abs(r.x0) < 12); assert.ok(50 + r.y0 + r.t0 / 2 < 62, `rumpun ${r.i} tertutup kartu`); }
  const [a, b] = [acak(7), acak(7)];
  for (let i = 0; i < 20; i++) assert.equal(a(), b());
});
