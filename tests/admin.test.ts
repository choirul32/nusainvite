import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { PGlite } from '@electric-sql/pglite';
import type { Db } from '../lib/db.ts';
import { daftarAcaraAdmin, pesananBelumLunas } from '../lib/admin.ts';

const pg = new PGlite();
const db: Db = { query: async (sql, params = []) => (await pg.query(sql, params as never[])).rows as never };
for (const f of fs.readdirSync(new URL('../supabase/migrations/', import.meta.url)).filter((x) => x.endsWith('.sql')).sort()) {
  await pg.exec(fs.readFileSync(new URL(`../supabase/migrations/${f}`, import.meta.url), 'utf8'));
}

async function siapkan() {
  await pg.exec(`truncate orders, event_sessions, members, projects restart identity cascade`);
  await db.query(
    `insert into projects (id, owner_tg_id, draft_config, published_config, published_at, setuju_hash, pratinjau_dikirim_pada)
     values (1, 11, $1::text::jsonb, $2::text::jsonb, now(), 'h', now()),
            (2, 22, $3::text::jsonb, null, null, null, null),
            (3, 33, '{}'::jsonb, $4::text::jsonb, null, null, null)`,
    [JSON.stringify({ nama1: 'Ani', nama2: 'Budi' }), JSON.stringify({ nama1: 'Ani', nama2: 'Budi' }),
      JSON.stringify({ nama1: 'Cici', nama2: 'Dedi' }), JSON.stringify({ nama1: 'Eka', nama2: 'Fira' })],
  );
  await db.query(`insert into event_sessions (project_id, nama, mulai) values
    (1, 'Resepsi', '2027-03-01T10:00:00+07:00'), (1, 'Akad', '2027-03-01T08:00:00+07:00'),
    (2, 'Akad', '2027-02-01T08:00:00+07:00')`);
  await db.query(`insert into orders (project_id, kode, harga, status, tg_id, nama) values
    (1, 'NI-A', 49000, 'menunggu_bayar', 11, 'Ani'), (1, 'NI-B', 49000, 'lunas', 11, 'Ani'),
    (null, 'NI-C', 49000, 'menunggu_bayar', 44, 'Gita'),
    (null, 'NI-D', 49000, 'menunggu_verifikasi', 55, 'Hana'),
    (null, 'NI-E', 49000, 'lunas', 66, 'Ira'),
    (null, 'NI-F', 49000, 'batal', 77, 'Joko')`);
}

test('daftarAcaraAdmin: field benar dan urut sesi pertama (null terakhir)', async () => {
  await siapkan();
  const a = await daftarAcaraAdmin(db);
  assert.deepEqual(a.map((x) => x.projectId), [2, 1, 3]);
  const p1 = a.find((x) => x.projectId === 1)!;
  assert.equal(p1.kodePesanan, 'NI-B'); // pesanan terbaru (id lebih besar, waktu sama)
  assert.equal(p1.statusBayar, 'lunas');
  assert.equal(p1.nama1, 'Ani');
  assert.equal(p1.nama2, 'Budi');
  assert.equal(p1.terbit, true);
  assert.equal(p1.disetujui, true);
  assert.equal(p1.pratinjauDikirim, true);
  assert.equal(p1.klienTgId, 11);
  assert.equal(new Date(p1.sesiPertama!).toISOString(), '2027-03-01T01:00:00.000Z');
  const p2 = a.find((x) => x.projectId === 2)!;
  assert.equal(p2.kodePesanan, null);
  assert.equal(p2.terbit, false);
  assert.equal(p2.disetujui, false);
  const p3 = a.find((x) => x.projectId === 3)!;
  assert.equal(p3.nama1, 'Eka'); // fallback published_config
  assert.equal(p3.sesiPertama, null);
  assert.equal(p3.terbit, true);
});

test('pesananBelumLunas hanya order tanpa project berstatus menunggu', async () => {
  await siapkan();
  const o = await pesananBelumLunas(db);
  assert.deepEqual(o.map((x) => x.kode).sort(), ['NI-C', 'NI-D']);
  const c = o.find((x) => x.kode === 'NI-C')!;
  assert.equal(c.nama, 'Gita');
  assert.equal(c.tgId, 44);
  assert.equal(c.harga, 49000);
  assert.equal(c.status, 'menunggu_bayar');
});
