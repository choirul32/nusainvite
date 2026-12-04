import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { PGlite } from '@electric-sql/pglite';
import type { Db } from '../lib/db.ts';
import { buatKodeMasuk, tukarKodeMasuk, normalisasiKode, hashKode, acakKode } from '../lib/kode-masuk.ts';
import { anggotaDi, sesiSah } from '../lib/anggota.ts';
import { checkinScope } from '../lib/checkin-scope.ts';
import { tandatanganiSesi } from '../lib/session.ts';

const pg = new PGlite();
const db: Db = { query: async (sql, params = []) => (await pg.query(sql, params as never[])).rows as never };
for (const f of fs.readdirSync(new URL('../supabase/migrations/', import.meta.url)).filter((x) => x.endsWith('.sql')).sort()) {
  await pg.exec(fs.readFileSync(new URL(`../supabase/migrations/${f}`, import.meta.url), 'utf8'));
}

const TG = 900;

async function siapkan() {
  await pg.exec(`truncate login_codes, rsvp, checkins, audit, guests, event_sessions, members, projects restart identity cascade`);
  await db.query(`insert into projects (id, owner_tg_id) values (1, $1)`, [TG]);
  await db.query(`insert into members (project_id, tg_id, nama, peran) values (1, $1, 'Rani', 'klien')`, [TG]);
}

test('kode acak tidak ambigu dan berformat 4-4', () => {
  const k = acakKode();
  assert.match(k, /^[A-HJ-NP-Z2-9]{4}-[A-HJ-NP-Z2-9]{4}$/);
  assert.equal(acakKode(100).length, 101);
});

test('normalisasi membuang spasi, tanda hubung, dan huruf besar/kecil', () => {
  assert.equal(normalisasiKode(' abcd-efgh '), 'ABCDEFGH');
  assert.equal(normalisasiKode('AbCd EfGh'), 'ABCDEFGH');
  assert.equal(hashKode('abcd-efgh'), hashKode('ABCDEFGH'));
});

test('kode bisa ditukar sekali saja', async () => {
  await siapkan();
  const { kode } = await buatKodeMasuk(db, { tgId: TG, projectId: 1 });
  const hasil = await tukarKodeMasuk(db, kode.toLowerCase());
  assert.deepEqual(hasil, { tgId: TG, projectId: 1 });
  assert.equal(await tukarKodeMasuk(db, kode), null, 'kode yang sama tidak bisa dipakai dua kali');
});

test('kode kedaluwarsa ditolak', async () => {
  await siapkan();
  const { kode } = await buatKodeMasuk(db, { tgId: TG, projectId: 1, umurMenit: -1 });
  assert.equal(await tukarKodeMasuk(db, kode), null);
});

test('kode baru mematikan kode lama', async () => {
  await siapkan();
  const pertama = await buatKodeMasuk(db, { tgId: TG, projectId: 1 });
  const kedua = await buatKodeMasuk(db, { tgId: TG, projectId: 1 });
  assert.equal(await tukarKodeMasuk(db, pertama.kode), null);
  assert.deepEqual(await tukarKodeMasuk(db, kedua.kode), { tgId: TG, projectId: 1 });
});

test('kode ngawur atau terlalu pendek ditolak tanpa menyentuh database', async () => {
  await siapkan();
  await buatKodeMasuk(db, { tgId: TG, projectId: 1 });
  assert.equal(await tukarKodeMasuk(db, 'ABCD-EFGH'), null);
  assert.equal(await tukarKodeMasuk(db, 'ABC'), null);
  assert.equal(await tukarKodeMasuk(db, ''), null);
});

test('anggotaDi hanya mengenali anggota pada acara itu', async () => {
  await siapkan();
  assert.deepEqual(await anggotaDi(db, TG, 1), { projectId: 1, nama: 'Rani', peran: 'klien' });
  assert.equal(await anggotaDi(db, TG, 2), null);
  assert.equal(await anggotaDi(db, 12345, 1), null);
});

test('sesi petugas mati begitu dicabut atau perannya berubah', async () => {
  await siapkan();
  await db.query(`update members set peran = 'petugas' where project_id = 1 and tg_id = $1`, [TG]);
  const sesi = {
    tgId: TG, nama: 'Rani', projectId: 1, peran: 'petugas' as const,
    exp: Math.floor(Date.now() / 1000) + 3600,
  };
  assert.ok(await sesiSah(db, sesi, null));

  await db.query(`update members set peran = 'klien' where project_id = 1 and tg_id = $1`, [TG]);
  assert.equal(await sesiSah(db, sesi, null), null, 'peran berubah = cookie tidak berlaku lagi');

  await db.query(`delete from members where project_id = 1 and tg_id = $1`, [TG]);
  assert.equal(await sesiSah(db, sesi, null), null);
  assert.equal(await sesiSah(db, null), null);
});

test('kode admin tanpa acara (project_id null) bisa dibuat dan ditukar', async () => {
  await siapkan();
  const { kode } = await buatKodeMasuk(db, { tgId: 4242, projectId: null });
  assert.deepEqual(await tukarKodeMasuk(db, kode), { tgId: 4242, projectId: null });
  assert.equal(await tukarKodeMasuk(db, kode), null);
});

test('checkinScope menolak sesi dan tamu dari acara lain', async () => {
  await siapkan();
  await db.query(`insert into projects (id, owner_tg_id) values (2, $1)`, [TG]);
  await db.query(`insert into event_sessions (id, project_id, nama, mulai) values (10, 1, 'A', now()), (20, 2, 'B', now())`);
  await db.query("insert into guests (id, project_id, nama, kuota, token, qr_token) values (100, 1, 'Tamu A', 1, '"+'a'.repeat(32)+"', 'qa'), (200, 2, 'Tamu B', 1, '"+'b'.repeat(32)+"', 'qb')");
  await db.query(`insert into rsvp (guest_id, session_id, status, jumlah_orang) values (100, 10, 'hadir', 1), (200, 20, 'hadir', 1)`);

  const lintasSesi = await checkinScope(db, { projectId: 1, sessionId: '20', petugasTgId: 555, qrToken: 'qb' });
  assert.equal(lintasSesi.ok, false, 'sesi acara B tidak boleh dipakai petugas acara A');
  const lintasTamu = await checkinScope(db, { projectId: 1, sessionId: '10', petugasTgId: 555, qrToken: 'qb' });
  assert.equal(lintasTamu.ok, false, 'tamu acara B tidak ditemukan di acara A');
  const sah = await checkinScope(db, { projectId: 1, sessionId: '10', petugasTgId: 555, qrToken: 'qa' });
  assert.equal(sah.ok && sah.hasil, 'baru');
});

test('cookie sesi hasil kode masuk memakai HMAC yang bisa dibaca ulang', async () => {
  const sesi = { tgId: TG, nama: 'Rani', projectId: 1, peran: 'petugas' as const, exp: Math.floor(Date.now() / 1000) + 60 };
  const { bacaSesi } = await import('../lib/session.ts');
  const cookie = tandatanganiSesi(sesi, 'rahasia-uji', 1);
  assert.deepEqual(bacaSesi(cookie, 'rahasia-uji')?.projectId, 1);
});
