import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { PGlite } from '@electric-sql/pglite';
import type { Db } from '../lib/db.ts';
import { bacaOpsi, ambilOpsi, simpanOpsi, setOpsi, jadikanTeks, OPSI_BAWAAN } from '../lib/opsi-notif.ts';

const pg = new PGlite();
const db: Db = { query: async (sql, params = []) => (await pg.query(sql, params as never[])).rows as never };
for (const f of fs.readdirSync(new URL('../supabase/migrations/', import.meta.url)).filter((x) => x.endsWith('.sql')).sort()) {
  await pg.exec(fs.readFileSync(new URL(`../supabase/migrations/${f}`, import.meta.url), 'utf8'));
}

async function siapkan() {
  await pg.exec(`truncate projects restart identity cascade`);
  await db.query(`insert into projects (id, owner_tg_id) values (1, 900)`);
}

test('bawaan semua aktif, termasuk untuk nilai kosong/rusak', () => {
  assert.deepEqual(bacaOpsi(null), OPSI_BAWAAN);
  assert.deepEqual(bacaOpsi({}), OPSI_BAWAAN);
  assert.deepEqual(bacaOpsi('bukan json'), OPSI_BAWAAN);
  assert.deepEqual(bacaOpsi({ rekap: 'ya' }), OPSI_BAWAAN);
});

test('jsonb string dari driver postgres dibaca benar', () => {
  assert.deepEqual(bacaOpsi('{"rekap":false,"rsvp":true}'), { rekap: false, rsvp: true });
  assert.deepEqual(bacaOpsi({ rekap: true, rsvp: false }), { rekap: true, rsvp: false });
});

test('simpan dan ubah satu kunci tanpa menghapus kunci lain', async () => {
  await siapkan();
  assert.deepEqual(await ambilOpsi(db, 1), OPSI_BAWAAN);

  await simpanOpsi(db, 1, { rekap: false, rsvp: false });
  assert.deepEqual(await ambilOpsi(db, 1), { rekap: false, rsvp: false });

  const hasil = await setOpsi(db, 1, 'rekap', true);
  assert.deepEqual(hasil, { rekap: true, rsvp: false });
  assert.deepEqual(await ambilOpsi(db, 1), { rekap: true, rsvp: false });
});

test('teks pengaturan menyebut status aktif/mati', () => {
  const t = jadikanTeks({ rekap: true, rsvp: false });
  assert.match(t, /Rekap harian: <b>aktif<\/b>/);
  assert.match(t, /Notifikasi RSVP: <b>mati<\/b>/);
});
