import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { PGlite } from '@electric-sql/pglite';
import type { Db } from '../lib/db.ts';
import { eksporCadangan, pulihkanCadangan, ringkasCadangan, DAFTAR_TABEL } from '../lib/cadangan.ts';

const pg = new PGlite();
const db: Db = { query: async (sql, params = []) => (await pg.query(sql, params as never[])).rows as never };
for (const f of fs.readdirSync(new URL('../supabase/migrations/', import.meta.url)).filter((x) => x.endsWith('.sql')).sort()) {
  await pg.exec(fs.readFileSync(new URL(`../supabase/migrations/${f}`, import.meta.url), 'utf8'));
}

async function siapkan() {
  await pg.exec(`truncate ${DAFTAR_TABEL.join(', ')} restart identity cascade`);
  await db.query(`insert into projects (id, owner_tg_id, draft_config, published_config, published_at)
    values (1, 900, '{"nama1":"Rani","nama2":"Dimas"}'::jsonb, '{"nama1":"Rani","nama2":"Dimas"}'::jsonb, now())`);
  await db.query(`insert into event_sessions (id, project_id, nama, mulai, lokasi) values (1, 1, 'Resepsi', now(), 'Gedung')`);
  await db.query(`insert into members (project_id, tg_id, nama, peran) values (1, 900, 'Rani', 'pemilik')`);
  await db.query(`insert into guests (id, project_id, nama, kuota, token, qr_token) values (1, 1, 'Budi', 2, $1, $2)`, ['a'.repeat(40), 'b'.repeat(40)]);
  await db.query(`insert into rsvp (guest_id, session_id, status, jumlah_orang) values (1, 1, 'hadir', 2)`);
  await db.query(`insert into checkins (guest_id, session_id, petugas_tg_id) values (1, 1, 901)`);
  await db.query(`insert into audit (project_id, aksi, detail) values (1, 'uji', '{"x":1}'::jsonb)`);
}

test('cadangan memuat semua tabel berisi data', async () => {
  await siapkan();
  const isi = await eksporCadangan(db);
  const ringkas = ringkasCadangan(isi);
  assert.equal(ringkas.projects, 1);
  assert.equal(ringkas.guests, 1);
  assert.equal(ringkas.rsvp, 1);
  assert.equal(ringkas.checkins, 1);
  assert.equal(isi.versi, 1);
});

test('pulihkan mengembalikan data termasuk jsonb dan waktu', async () => {
  await siapkan();
  const isi = await eksporCadangan(db);

  // rusak data: hapus semua
  await pg.exec(`truncate ${DAFTAR_TABEL.join(', ')} restart identity cascade`);
  const [kosong] = await db.query<{ n: number }>(`select count(*)::int n from projects`);
  assert.equal(kosong.n, 0);

  const hasil = await pulihkanCadangan(db, isi);
  assert.equal(hasil.projects, 1);
  assert.equal(hasil.guests, 1);

  const [p] = await db.query<{ nama1: string; published_at: string | null }>(
    `select published_config->>'nama1' as nama1, published_at::text from projects where id = 1`,
  );
  assert.equal(p.nama1, 'Rani');
  assert.ok(p.published_at);

  const [r] = await db.query<{ jumlah: number }>(`select jumlah_orang as jumlah from rsvp where guest_id = 1`);
  assert.equal(r.jumlah, 2);

  // insert baru setelah pemulihan tidak bentrok id
  const [baru] = await db.query<{ id: string }>(
    `insert into guests (project_id, nama, kuota, token, qr_token) values (1, 'Sari', 1, $1, $2) returning id::text`,
    ['c'.repeat(40), 'd'.repeat(40)],
  );
  assert.ok(Number(baru.id) > 1);
});

test('berkas versi lain ditolak', async () => {
  await siapkan();
  await assert.rejects(() => pulihkanCadangan(db, { versi: 2 as unknown as 1, dibuat: '', tabel: {} }), /versi/);
});
