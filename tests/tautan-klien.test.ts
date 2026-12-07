import test from 'node:test';
import assert from 'node:assert/strict';
import { acakKode, normalisasiKode, hashKode, buatKodeKlien, kodeAktif, tukarKodeKlien } from '../lib/tautan-klien.ts';

/* Fase 3.2: jembatan web → bot. Admin membuat undangan di web, klien hanya punya Telegram. */

import { siapkanDb } from './bantu.ts';
const { pg, db } = await siapkanDb();

async function siapkan() {
  await pg.exec(`truncate tautan_klien, ucapan, revisi, rsvp, checkins, audit, guests, event_sessions, members, orders, projects restart identity cascade`);
  await db.query(`insert into projects (id, owner_tg_id, slug) values (1, 0, 'rani-dimas')`);
  await pg.exec(`select setval(pg_get_serial_sequence('projects','id'), 1)`);
}

const KODE = 'ABCD-EFGH';
const tetap = () => KODE;

/* ---------- bentuk kode ---------- */

test('kode 8 huruf dengan tanda hubung, tanpa huruf mirip angka', () => {
  const k = acakKode();
  assert.match(k, /^[A-HJ-NP-Z2-9]{4}-[A-HJ-NP-Z2-9]{4}$/);
  assert.equal(k.length, 9);
  assert.doesNotMatch(k, /[IO01]/);
});

test('normalisasi membuang spasi, tanda hubung, dan huruf besar/kecil', () => {
  assert.equal(normalisasiKode(' abcd-efgh '), 'ABCDEFGH');
  assert.equal(normalisasiKode('ABCD EFGH'), 'ABCDEFGH');
  assert.equal(normalisasiKode('abcd.efgh'), 'ABCDEFGH');
  assert.equal(normalisasiKode(''), '');
});

test('hash tidak menyimpan kode asli', () => {
  const h = hashKode(KODE);
  assert.equal(h.length, 64);
  assert.doesNotMatch(h, /ABCD/i);
  assert.equal(hashKode('abcd efgh'), h, 'normalisasi berlaku sebelum hash');
});

/* ---------- membuat & menukar ---------- */

test('kode baru tersimpan sebagai hash, bukan teks asli', async () => {
  await siapkan();
  const { kode } = await buatKodeKlien(db, 1, { acak: tetap });
  assert.equal(kode, KODE);
  const [row] = await db.query<{ kode_hash: string }>(`select kode_hash from tautan_klien where project_id = 1`);
  assert.equal(row.kode_hash, hashKode(KODE));
  assert.notEqual(row.kode_hash, KODE);
  assert.equal(await kodeAktif(db, 1), true);
});

test('kode baru mematikan kode lama yang belum dipakai', async () => {
  await siapkan();
  await buatKodeKlien(db, 1, { acak: () => 'AAAA-BBBB' });
  await buatKodeKlien(db, 1, { acak: () => 'CCCC-DDDD' });
  const semua = await db.query(`select 1 from tautan_klien where project_id = 1`);
  assert.equal(semua.length, 1, 'hanya satu kode aktif');

  assert.equal((await tukarKodeKlien(db, { kode: 'AAAA-BBBB', tgId: 900, nama: 'Rani' })).ok, false);
  assert.equal((await tukarKodeKlien(db, { kode: 'CCCC-DDDD', tgId: 900, nama: 'Rani' })).ok, true);
});

test('tukar kode menjadikan pengguna klien acara itu', async () => {
  await siapkan();
  await buatKodeKlien(db, 1, { acak: tetap });
  const h = await tukarKodeKlien(db, { kode: KODE, tgId: 900, nama: '  Rani   Anggraini ' });
  assert.deepEqual(h, { ok: true, projectId: 1 });

  const [m] = await db.query<{ nama: string; peran: string }>(`select nama, peran from members where tg_id = 900`);
  assert.equal(m.peran, 'klien');
  assert.equal(m.nama, 'Rani Anggraini', 'spasi dirapikan');
  assert.equal(await kodeAktif(db, 1), false, 'kode sudah terpakai');
});

test('kode hanya bisa dipakai sekali', async () => {
  await siapkan();
  await buatKodeKlien(db, 1, { acak: tetap });
  assert.equal((await tukarKodeKlien(db, { kode: KODE, tgId: 900, nama: 'Rani' })).ok, true);
  const kedua = await tukarKodeKlien(db, { kode: KODE, tgId: 901, nama: 'Orang Lain' });
  assert.equal(kedua.ok, false);
  assert.match((kedua as { alasan: string }).alasan, /sudah dipakai/);
});

test('kode salah atau terlalu pendek ditolak', async () => {
  await siapkan();
  await buatKodeKlien(db, 1, { acak: tetap });
  assert.equal((await tukarKodeKlien(db, { kode: 'ZZZZ-ZZZZ', tgId: 900 })).ok, false);
  assert.match((await tukarKodeKlien(db, { kode: 'ABC', tgId: 900 }) as { alasan: string }).alasan, /terlalu pendek/);
  assert.equal((await tukarKodeKlien(db, { kode: KODE, tgId: 0 })).ok, false);
});

test('kode boleh diketik tanpa tanda hubung atau huruf kecil', async () => {
  await siapkan();
  await buatKodeKlien(db, 1, { acak: tetap });
  assert.equal((await tukarKodeKlien(db, { kode: 'abcdefgh', tgId: 900 })).ok, true);
});

test('petugas yang menukar kode tidak dinaikkan jadi klien', async () => {
  await siapkan();
  await db.query(`insert into members (project_id, tg_id, nama, peran) values (1, 901, 'Rio', 'petugas')`);
  await buatKodeKlien(db, 1, { acak: tetap });
  assert.equal((await tukarKodeKlien(db, { kode: KODE, tgId: 901, nama: 'Rio' })).ok, true);
  const [m] = await db.query<{ peran: string }>(`select peran from members where tg_id = 901`);
  assert.equal(m.peran, 'petugas', 'peran lama dipertahankan');
});

test('kode satu acara tidak berlaku untuk acara lain', async () => {
  await siapkan();
  await db.query(`insert into projects (id, owner_tg_id) values (2, 0)`);
  await buatKodeKlien(db, 2, { acak: tetap });
  const h = await tukarKodeKlien(db, { kode: KODE, tgId: 900, nama: 'Rani' });
  assert.equal(h.ok, true);
  if (!h.ok) return;
  assert.equal(h.projectId, 2, 'kode mengarah ke acara pemiliknya');
});

test('tautan tercatat di audit tanpa data pribadi berlebih', async () => {
  await siapkan();
  await buatKodeKlien(db, 1, { acak: tetap });
  await tukarKodeKlien(db, { kode: KODE, tgId: 900, nama: 'Rani' });
  const [a] = await db.query<{ aksi: string; detail: string }>(
    `select aksi, detail::text from audit where aksi = 'klien.taut'`,
  );
  assert.equal(a.aksi, 'klien.taut');
  assert.match(a.detail, /kode/);
});
