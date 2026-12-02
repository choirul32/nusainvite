import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { PGlite } from '@electric-sql/pglite';
import type { Db } from '../lib/db.ts';
import { bersihkanData } from '../lib/retensi.ts';

const pg = new PGlite();
const db: Db = { query: async (sql, params = []) => (await pg.query(sql, params as never[])).rows as never };
for (const f of fs.readdirSync(new URL('../supabase/migrations/', import.meta.url)).filter((x) => x.endsWith('.sql')).sort()) {
  await pg.exec(fs.readFileSync(new URL(`../supabase/migrations/${f}`, import.meta.url), 'utf8'));
}

const token = (c: string) => c.repeat(40);

async function siapkan() {
  await pg.exec(`truncate audit, login_codes, rsvp, checkins, guests, event_sessions, members, projects restart identity cascade`);
  // Acara lama: sesi 2 tahun lalu
  await db.query(
    `insert into projects (id, owner_tg_id, published_config, published_at)
     values (1, 900, '{"nama1":"Lama","nama2":"Selesai"}'::jsonb, now() - interval '25 months')`,
  );
  await db.query(`insert into event_sessions (id, project_id, nama, mulai) values (1, 1, 'Resepsi', now() - interval '25 months')`);
  // Acara baru: sesi 1 bulan lalu
  await db.query(
    `insert into projects (id, owner_tg_id, published_config, published_at)
     values (2, 901, '{"nama1":"Baru","nama2":"Jalan"}'::jsonb, now() - interval '2 months')`,
  );
  await db.query(`insert into event_sessions (id, project_id, nama, mulai) values (2, 2, 'Resepsi', now() - interval '1 month')`);

  await db.query(
    `insert into guests (project_id, nama, kuota, token, qr_token) values
     (1, 'Tamu Lama', 2, $1, $2), (2, 'Tamu Baru', 2, $3, $4)`,
    [token('a'), token('b'), token('c'), token('d')],
  );
  await db.query(`insert into rsvp (guest_id, session_id, status, jumlah_orang) values (1, 1, 'hadir', 2)`);
  await db.query(`insert into checkins (guest_id, session_id, petugas_tg_id) values (1, 1, 900)`);

  await db.query(`insert into audit (project_id, aksi, waktu) values (1, 'lama', now() - interval '30 months'), (1, 'baru', now())`);
}

test('dry run hanya menghitung, tidak menghapus', async () => {
  await siapkan();
  const h = await bersihkanData(db, { sekarang: new Date() });
  assert.equal(h.terapkan, false);
  assert.equal(h.acaraTerdampak, 1);
  assert.equal(h.calonTamu, 1);
  assert.equal(h.tamuDihapus, 0);
  assert.equal(h.auditDihapus, 1, 'audit 30 bulan terhitung');

  const [sisa] = await db.query<{ n: number }>(`select count(*)::int n from guests`);
  assert.equal(sisa.n, 2, 'tidak ada yang terhapus saat dry run');
});

test('terapkan menghapus tamu acara lama beserta RSVP/check-in, acara baru utuh', async () => {
  await siapkan();
  const h = await bersihkanData(db, { terapkan: true, sekarang: new Date() });
  assert.equal(h.tamuDihapus, 1);
  assert.equal(h.auditDihapus, 1);

  const [tamu] = await db.query<{ nama: string }>(`select nama from guests`);
  assert.deepEqual(tamu, { nama: 'Tamu Baru' });

  const [rsvp] = await db.query<{ n: number }>(`select count(*)::int n from rsvp`);
  const [checkin] = await db.query<{ n: number }>(`select count(*)::int n from checkins`);
  assert.equal(rsvp.n, 0, 'RSVP tamu yang dihapus ikut hilang');
  assert.equal(checkin.n, 0, 'check-in tamu yang dihapus ikut hilang');

  const [audit] = await db.query<{ aksi: string }>(`select aksi from audit order by id`);
  assert.equal(audit.aksi, 'baru', 'audit lama dihapus, audit baru disimpan');
});

test('umur retensi bisa diatur dan aman dijalankan dua kali', async () => {
  await siapkan();
  const pertama = await bersihkanData(db, { terapkan: true, umurBulanTamu: 6, sekarang: new Date() });
  assert.equal(pertama.acaraTerdampak, 1, 'hanya acara yang sesinya lebih tua dari 6 bulan');
  const kedua = await bersihkanData(db, { terapkan: true, sekarang: new Date() });
  assert.equal(kedua.tamuDihapus, 0, 'jalan kedua tidak menghapus apa-apa lagi');
});
