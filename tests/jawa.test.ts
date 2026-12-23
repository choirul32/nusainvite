import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { berkas, GAMBAR, kelasNama, PROSESI, type NamaGambar } from '../app/(publik)/u/_template/jawa/prosesi.ts';

test('ilustrasi prosesi ada, ringan, dan ukurannya cocok', () => {
  for (const n of Object.keys(GAMBAR) as NamaGambar[]) {
    const b = fs.readFileSync(new URL(`../public${berkas(n)}`, import.meta.url));
    assert.ok(b.length < 200 * 1024, `${n} lebih dari 200 KB`);
    /* Kanvas WebP (VP8X) menyimpan lebar-1 dan tinggi-1 dalam 24 bit. */
    assert.deepEqual([b.readUIntLE(24, 3) + 1, b.readUIntLE(27, 3) + 1], [...GAMBAR[n]], n);
  }
});

test('makna prosesi tidak menyatakan pasangan menjalankannya', () => {
  for (const p of Object.values(PROSESI)) assert.doesNotMatch(p.makna, /\b(kami|akan)\b/i);
});

test('nama tamu panjang memakai huruf lebih kecil', () => {
  assert.equal(kelasNama('Budi Santoso'), undefined);
  assert.equal(kelasNama('Bapak Muhammad Abdurrahman'), 'pr-nama-sedang');
  assert.equal(kelasNama('Bapak H. Muhammad Abdurrahman & Keluarga'), 'pr-nama-panjang');
});
