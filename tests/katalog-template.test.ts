import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { daftarTemplate } from '../lib/pesanan.ts';

/* Fase 2.3: katalog template harus sejalan dengan komponen yang benar-benar ada.
   Migrasi 0013 mendaftarkan biru + bunga, 0020 menambahkan tiket-konser; urutannya
   boarding-pass, biru, bunga, tiket-konser. */

import { siapkanDb } from './bantu.ts';
const { pg, db } = await siapkanDb();

test('katalog berisi template yang komponennya ada', async () => {
  const ts = await daftarTemplate(db);
  const kode = ts.map((t) => t.kode);
  assert.ok(kode.includes('boarding-pass'));
  assert.ok(kode.includes('biru'));
  assert.ok(kode.includes('bunga'));
  assert.ok(kode.includes('tiket-konser'));

  /* Setiap kode di katalog harus punya berkas komponen di app/u/_template/<kode>.tsx.
     Ini yang mencegah bot menjual template yang tidak bisa dirender. */
  for (const k of kode) {
    const ada = fs.existsSync(new URL(`../app/u/_template/${k}.tsx`, import.meta.url));
    assert.ok(ada, `komponen template ${k} tidak ditemukan`);
  }
});

test('harga template baru sama dengan HARGA tunggal', async () => {
  const ts = await daftarTemplate(db);
  for (const t of ts) assert.equal(Number(t.harga), 49000, `${t.kode} harga ${t.harga}`);
});

test('urutan katalog: boarding-pass, biru, bunga, tiket-konser', async () => {
  const kode = (await daftarTemplate(db)).map((t) => t.kode);
  assert.deepEqual(kode, ['boarding-pass', 'biru', 'bunga', 'tiket-konser']);
});

test('migrasi 0013 idempoten (dijalankan ulang tidak menggandakan)', async () => {
  const sql = fs.readFileSync(new URL('../supabase/migrations/0013_template_biru_bunga.sql', import.meta.url), 'utf8');
  await pg.exec(sql);
  await pg.exec(sql);
  const [n] = await db.query<{ n: string }>(`select count(*)::text n from templates where kode = 'bunga'`);
  assert.equal(n.n, '1');
});
