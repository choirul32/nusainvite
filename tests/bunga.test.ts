import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { BUNGA, berkas, kataTerpanjang, kelasNama, TANGKAI, TINGGI_BERKAS, type Jenis } from '../app/(publik)/u/_template/bunga/rangkai.ts';

test('tiap jenis bunga punya berkas dan tangkai di buket', () => {
  for (const j of Object.keys(BUNGA) as Jenis[]) {
    const b = fs.readFileSync(new URL(`../public${berkas(j)}`, import.meta.url));
    assert.ok(b.length < 200 * 1024, `${j} lebih dari 200 KB`);
    assert.ok(TANGKAI.some((t) => t.jenis === j), `${j} tidak ada di buket`);
    /* Kanvas WebP (VP8X) menyimpan lebar-1 dan tinggi-1 dalam 24 bit; harus cocok dengan data letak. */
    assert.equal(b.readUIntLE(24, 3) + 1, BUNGA[j].lebar);
    assert.equal(b.readUIntLE(27, 3) + 1, TINGGI_BERKAS);
  }
});

test('nama panjang memakai huruf lebih kecil', () => {
  assert.equal(kelasNama('Budi Santoso'), undefined);
  assert.equal(kelasNama('Bapak Muhammad Abdurrahman'), 'bk-nama-sedang');
  assert.equal(kelasNama('Bapak H. Muhammad Abdurrahman & Keluarga'), 'bk-nama-panjang');
  assert.equal(kataTerpanjang('Rani & Dimas'), 6);
  assert.equal(kataTerpanjang('Maharani Kusumawardhani'), 14);
});
