import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { daftarTemplate } from '../lib/pesanan.ts';
import { TEMPLATE } from '../app/(publik)/katalog.ts';

/* Fase 2.3: katalog template harus sejalan dengan komponen yang benar-benar ada.
   Migrasi 0013 mendaftarkan biru + bunga; migrasi 0020 memensiunkan biru karena
   desainnya sekarang dipakai template boarding-pass. */

import { siapkanDb } from './bantu.ts';
const { pg, db } = await siapkanDb();

test('katalog berisi template yang komponennya ada', async () => {
  const ts = await daftarTemplate(db);
  const kode = ts.map((t) => t.kode);
  assert.ok(kode.includes('boarding-pass'));
  assert.ok(!kode.includes('biru'), 'biru sudah dipensiunkan');
  assert.ok(kode.includes('bunga'));

  /* Setiap kode di katalog harus punya berkas komponen di app/u/_template/<kode>.tsx.
     Ini yang mencegah bot menjual template yang tidak bisa dirender. */
  for (const k of kode) {
    const ada = fs.existsSync(new URL(`../app/(publik)/u/_template/${k}.tsx`, import.meta.url));
    assert.ok(ada, `komponen template ${k} tidak ditemukan`);
  }
});

test('beranda memuat semua template aktif, lengkap dengan gambar preview', async () => {
  const kode = (await daftarTemplate(db)).map((t) => t.kode).sort();
  assert.deepEqual(TEMPLATE.map((t) => t.kode).sort(), kode);
  for (const t of TEMPLATE) {
    assert.ok(fs.existsSync(new URL(`../public${t.gambar}`, import.meta.url)), `gambar ${t.gambar} tidak ditemukan`);
  }
});

test('harga template baru sama dengan HARGA tunggal', async () => {
  const ts = await daftarTemplate(db);
  for (const t of ts) assert.equal(Number(t.harga), 49000, `${t.kode} harga ${t.harga}`);
});

test('urutan katalog: boarding-pass, bunga, jawa, tiket-konser, surat-cinta, cat-air, popup-jawa, pagelaran-wayang, peta-petualangan, rapor-cinta, diorama-kertas, taman-sari, poster-tur, galeri-seni, sampul-majalah, lampung-pepadun, lalu seri adat', async () => {
  const kode = (await daftarTemplate(db)).map((t) => t.kode);
  assert.deepEqual(kode, ['boarding-pass', 'bunga', 'jawa', 'tiket-konser', 'surat-cinta', 'cat-air', 'popup-jawa', 'pagelaran-wayang', 'peta-petualangan', 'rapor-cinta', 'diorama-kertas', 'taman-sari', 'poster-tur', 'galeri-seni', 'sampul-majalah', 'lampung-pepadun', 'payung-geulis', 'taman-jepun', 'suntiang', 'palang-pintu', 'layar-pinisi', 'rumah-mawar', 'telaga-teratai', 'ladang-matahari', 'rimba-anggrek', 'taman-wijayakusuma', 'pasar-malam', 'gerbang-cahaya', 'kain-sutra', 'kebun-senja', 'malam-perdana', 'rasi-kita', 'tinta-pualam', 'retak-emas', 'taman-kubis', 'menara-emas', 'ukir-jati', 'dinding-bunga', 'batik-buketan', 'herbarium', 'lukisan-lama', 'permadani-bunga', 'koran-pagi', 'obrolan-hp', 'kaset-kita', 'empat-musim', 'terminal-cinta', 'kampung-piksel', 'tirai-manik', 'neon-hujan', 'taman-pasir', 'gelombang-janji', 'kota-isometrik', 'kartu-pos', 'laut-dalam', 'layang-layang', 'lipat-origami', 'bunga-garis', 'huruf-besar', 'ubin-kinetik', 'aurora-utara', 'komik-cinta']);
});

test('migrasi 0013 idempoten (dijalankan ulang tidak menggandakan)', async () => {
  const sql = fs.readFileSync(new URL('../supabase/migrations/0013_template_biru_bunga.sql', import.meta.url), 'utf8');
  await pg.exec(sql);
  await pg.exec(sql);
  const [n] = await db.query<{ n: string }>(`select count(*)::text n from templates where kode = 'bunga'`);
  assert.equal(n.n, '1');
});
