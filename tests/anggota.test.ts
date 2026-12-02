import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { PGlite } from '@electric-sql/pglite';
import type { Db } from '../lib/db.ts';
import { tambahAnggota, hapusAnggota, daftarAnggota, anggotaDi, sesiSah } from '../lib/anggota.ts';

const pg = new PGlite();
const db: Db = { query: async (sql, params = []) => (await pg.query(sql, params as never[])).rows as never };
for (const f of fs.readdirSync(new URL('../supabase/migrations/', import.meta.url)).filter((x) => x.endsWith('.sql')).sort()) {
  await pg.exec(fs.readFileSync(new URL(`../supabase/migrations/${f}`, import.meta.url), 'utf8'));
}

const OWNER = 900;

async function siapkan() {
  await pg.exec(`truncate audit, login_codes, rsvp, checkins, guests, event_sessions, members, projects restart identity cascade`);
  await db.query(`insert into projects (id, owner_tg_id) values (1, $1)`, [OWNER]);
  await db.query(`insert into members (project_id, tg_id, nama, peran) values (1, $1, 'Rani', 'pemilik')`, [OWNER]);
}

test('undang petugas menyimpan anggota dan menulis audit', async () => {
  await siapkan();
  const h = await tambahAnggota(db, 1, { tgId: 555, nama: 'Rio' });
  assert.equal(h.ok, true);
  assert.deepEqual(await anggotaDi(db, 555, 1), { projectId: 1, nama: 'Rio', peran: 'petugas' });

  const [audit] = await db.query<{ aksi: string }>(`select aksi from audit where aksi = 'anggota.tambah'`);
  assert.equal(audit.aksi, 'anggota.tambah');
});

test('undang petugas menolak ID tidak valid dan pemilik yang sudah ada', async () => {
  await siapkan();
  assert.equal((await tambahAnggota(db, 1, { tgId: Number.NaN })).ok, false);
  assert.equal((await tambahAnggota(db, 1, { tgId: 0 })).ok, false);
  const h = await tambahAnggota(db, 1, { tgId: OWNER });
  assert.equal(h.ok, false);
  if (!h.ok) assert.match(h.alasan, /pemilik/);
});

test('undang ulang memperbarui nama tanpa menggandakan baris', async () => {
  await siapkan();
  await tambahAnggota(db, 1, { tgId: 555, nama: 'Rio' });
  await tambahAnggota(db, 1, { tgId: 555, nama: 'Rio Pratama' });
  const baris = await daftarAnggota(db, 1);
  assert.equal(baris.filter((b) => b.tgId === 555).length, 1);
  assert.equal(baris.find((b) => b.tgId === 555)?.nama, 'Rio Pratama');
});

test('cabut petugas menghapus anggota dan sesinya langsung tidak sah', async () => {
  await siapkan();
  await tambahAnggota(db, 1, { tgId: 555, nama: 'Rio' });
  const sesi = { tgId: 555, nama: 'Rio', projectId: 1, peran: 'petugas' as const, exp: Math.floor(Date.now() / 1000) + 600 };
  assert.ok(await sesiSah(db, sesi));

  const h = await hapusAnggota(db, 1, 555);
  assert.equal(h.ok, true);
  assert.equal(await anggotaDi(db, 555, 1), null);
  assert.equal(await sesiSah(db, sesi), null, 'cookie petugas yang dicabut tidak berlaku lagi');
});

test('pemilik tidak bisa dicabut dan cabut anggota tak dikenal ditolak', async () => {
  await siapkan();
  const h = await hapusAnggota(db, 1, OWNER);
  assert.equal(h.ok, false);
  if (!h.ok) assert.match(h.alasan, /pemilik/);
  assert.equal((await hapusAnggota(db, 1, 777)).ok, false);
});

test('daftarAnggota mengurutkan pemilik lebih dulu', async () => {
  await siapkan();
  await tambahAnggota(db, 1, { tgId: 555, nama: 'Rio' });
  const baris = await daftarAnggota(db, 1);
  assert.equal(baris[0].peran, 'pemilik');
  assert.deepEqual(baris.map((b) => b.tgId).sort((a, b) => a - b), [555, OWNER]);
});
