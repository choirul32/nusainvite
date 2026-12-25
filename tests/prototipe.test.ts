import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { TERPAKAI } from '../lib/slug.ts';

/* Prototipe HTML (docs/product/prototipe-20.md): halaman statis yang harus lolos CSP situs dan tidak terindeks. */
const DASAR = 'public/prototipe';
const KODE = readdirSync(DASAR).filter((x) => existsSync(`${DASAR}/${x}/index.html`));

test('ada 20 prototipe, semuanya tampil di galeri, dan alamatnya tidak bisa dipakai undangan', () => {
  const galeri = readFileSync(`${DASAR}/index.html`, 'utf8');
  assert.equal(KODE.length, 20);
  for (const k of KODE) assert.ok(galeri.includes(`'${k}'`) && existsSync(`${DASAR}/_bersama/pratinjau/${k}.webp`), k);
  assert.ok(TERPAKAI.has('prototipe'));
});

for (const kode of KODE) {
  test(`prototipe ${kode}: tanpa huruf atau skrip dari luar, noindex, dan asetnya ada`, () => {
    const s = readFileSync(`${DASAR}/${kode}/index.html`, 'utf8');
    assert.doesNotMatch(s, /fonts\.(googleapis|gstatic)\.com|<script[^>]+src=["']https?:/);
    assert.match(s, /name="robots" content="noindex/);
    for (const [, a] of s.matchAll(/["'(](aset\/[\w-]+\.webp)/g)) assert.ok(existsSync(`${DASAR}/${kode}/${a}`), a);
    for (const [, a] of s.matchAll(/\.\.\/(_bersama\/huruf\/[\w]+\.woff2)/g)) assert.ok(existsSync(`${DASAR}/${a}`), a);
  });
}
