import test from 'node:test';
import assert from 'node:assert/strict';
import { bolakBalik, perBaris } from '../app/(publik)/u/_template/permadani-bunga/laju.ts';
import { ketupat, ukuranSel } from '../app/(publik)/u/_template/permadani-bunga/wol.ts';

/* Hitungan tenun template Permadani Bunga (docs/product/seri-bunga.md). */

test('permadani-bunga: teropong bolak-balik di antara 0 dan 1, dan tenunan maju per baris utuh', () => {
  for (const [t, x] of [[0, 0], [0.5, 0.5], [1, 1], [1.25, 0.75], [2, 0], [7, 1], [-0.5, 0.5]]) assert.ok(Math.abs(bolakBalik(t) - x) < 1e-9, `${t}`);
  for (let y = 0; y < 60; y += 0.7) assert.equal(perBaris(y) % 3, 0);
});

test('permadani-bunga: sel wol selalu utuh dalam piksel dan lis ketupatnya setangkup', () => {
  for (const dpr of [1, 1.25, 1.5]) for (const css of [2, 2.6, 3]) { const [w, h] = ukuranSel(css, dpr); assert.ok(Number.isInteger(w) && Number.isInteger(h) && w >= 3 && h >= 2); }
  for (let r = 0; r < 7; r++) for (let k = 0; k < 8; k++) { assert.equal(ketupat(k, r), ketupat(k, 6 - r)); assert.equal(ketupat(k, r), ketupat(8 - k, r)); assert.equal(ketupat(k, r), ketupat(k + 8, r)); }
});
