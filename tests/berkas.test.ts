import test from 'node:test';
import assert from 'node:assert/strict';
import { keteranganUkuran, periksaBerkas, periksaHasilKecil, ukuranTerbaca } from '../lib/berkas.ts';

/* Aturan pemilihan berkas dashboard. Diuji tanpa browser: keputusan boleh/tidaknya
   sebuah berkas harus sama di komponen dan (nantinya) di jalur lain, dan pesan galat
   harus menyebut batas yang jelas. */

const FOTO_MAKS = 3_500_000;

test('ukuran ditampilkan dalam KB atau MB yang mudah dibaca', () => {
  assert.equal(ukuranTerbaca(0), '0 KB');
  assert.equal(ukuranTerbaca(500), '1 KB');
  assert.equal(ukuranTerbaca(820_000), '820 KB');
  assert.equal(ukuranTerbaca(3_500_000), '3.50 MB');
});

test('keterangan ukuran menyebut foto yang dikecilkan', () => {
  assert.equal(keteranganUkuran(800_000, 8_000_000), '800 KB (dikecilkan dari 8.00 MB)');
  assert.equal(keteranganUkuran(800_000, 820_000), '800 KB', 'selisih kecil tidak disebut');
});

test('gambar: jenis dan batas ukuran diperiksa', () => {
  const ok = periksaBerkas({ jenis: 'gambar', tipe: 'image/jpeg', ukuran: 900_000, nama: 'a.jpg', maksByte: FOTO_MAKS });
  assert.equal(ok.ok, true);
  if (ok.ok) assert.equal(ok.keterangan, '900 KB');

  const bukanGambar = periksaBerkas({ jenis: 'gambar', tipe: 'application/pdf', ukuran: 1000, nama: 'a.pdf', maksByte: FOTO_MAKS });
  assert.equal(bukanGambar.ok, false);
  if (!bukanGambar.ok) assert.match(bukanGambar.pesan, /JPG, PNG, atau WebP/);

  const terlaluBesar = periksaBerkas({ jenis: 'gambar', tipe: 'image/png', ukuran: 5_000_000, nama: 'b.png', maksByte: FOTO_MAKS });
  assert.equal(terlaluBesar.ok, false);
  if (!terlaluBesar.ok) assert.match(terlaluBesar.pesan, /5\.00 MB.*3\.50 MB/);
});

test('audio: hanya MP3/M4A/OGG yang diterima', () => {
  assert.equal(periksaBerkas({ jenis: 'audio', tipe: 'audio/mpeg', ukuran: 3_000_000, nama: 'a.mp3', maksByte: 4_000_000 }).ok, true);
  assert.equal(periksaBerkas({ jenis: 'audio', tipe: 'audio/ogg', ukuran: 1_000_000, nama: 'a.ogg' }).ok, true);

  const video = periksaBerkas({ jenis: 'audio', tipe: 'video/mp4', ukuran: 1_000_000, nama: 'a.mp4' });
  assert.equal(video.ok, false);
  if (!video.ok) assert.match(video.pesan, /MP3, M4A, atau OGG/);

  const terlaluBesar = periksaBerkas({ jenis: 'audio', tipe: 'audio/mpeg', ukuran: 5_000_000, nama: 'b.mp3', maksByte: 4_000_000 });
  assert.equal(terlaluBesar.ok, false);
});

test('jenis "berkas" menerima apa pun selama batas ukuran terpenuhi', () => {
  assert.equal(periksaBerkas({ jenis: 'berkas', tipe: 'application/pdf', ukuran: 100_000, nama: 'bukti.pdf' }).ok, true);
  assert.equal(periksaBerkas({ jenis: 'berkas', tipe: 'application/zip', ukuran: 100_000, nama: 'a.zip' }).ok, true);

  const besar = periksaBerkas({ jenis: 'berkas', tipe: 'application/zip', ukuran: 9_000_000, nama: 'a.zip', maksByte: 1_000_000 });
  assert.equal(besar.ok, false);
});

test('berkas kosong atau tanpa nama ditolak sebelum menyentuh jaringan', () => {
  assert.equal(periksaBerkas({ jenis: 'gambar', tipe: 'image/jpeg', ukuran: 0, nama: 'a.jpg' }).ok, false);
  assert.equal(periksaBerkas({ jenis: 'gambar', tipe: 'image/jpeg', ukuran: 100, nama: '   ' }).ok, false);
});

test('hasil pengecilan: masih ditolak bila belum di bawah batas', () => {
  const masih = periksaHasilKecil({ ukuran: 4_000_000, asli: 9_000_000, maksByte: FOTO_MAKS });
  assert.equal(masih.ok, false);
  if (!masih.ok) assert.match(masih.pesan, /setelah dikecilkan/);

  const lolos = periksaHasilKecil({ ukuran: 700_000, asli: 9_000_000, maksByte: FOTO_MAKS });
  assert.equal(lolos.ok, true);
  if (lolos.ok) {
    assert.equal(lolos.kecil, true);
    assert.equal(lolos.keterangan, '700 KB (dikecilkan dari 9.00 MB)');
  }
});

test('foto yang sudah kecil tidak ditandai "dikecilkan"', () => {
  const hasil = periksaHasilKecil({ ukuran: 700_000, asli: 720_000, maksByte: FOTO_MAKS });
  assert.equal(hasil.ok, true);
  if (hasil.ok) assert.equal(hasil.kecil, false);
});
