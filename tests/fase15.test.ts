import test from 'node:test';
import assert from 'node:assert/strict';
import {
  tambahUcapan, daftarUcapan, daftarUcapanAdmin, sembunyikanUcapan, hapusUcapan,
} from '../lib/ucapan.ts';
import { tambahTamu, ubahMejaTamu } from '../lib/tamu.ts';
import { susunAcara, ambilUndangan } from '../lib/undangan.ts';
import { SLOT_FOTO, DAFTAR_SLOT, rakitIsi } from '../lib/isi.ts';

import { siapkanDb } from './bantu.ts';
const { pg, db } = await siapkanDb();

const TOKEN = 't'.repeat(40);
void TOKEN;

async function siapkan() {
  await pg.exec(`truncate ucapan, revisi, rsvp, checkins, audit, guests, event_sessions, members, orders, projects restart identity cascade`);
  await db.query(`insert into projects (id, owner_tg_id, draft_config) values (1, 0, '{"nama1":"Rani","nama2":"Dimas"}'::jsonb)`);
  await pg.exec(`select setval(pg_get_serial_sequence('projects','id'), 1)`);
}

/* ---------- ucapan ---------- */

test('ucapan: nama & pesan wajib, spasi dirapikan', async () => {
  await siapkan();
  assert.match((await tambahUcapan(db, { projectId: 1, nama: '  ', pesan: 'Halo' }) as { alasan: string }).alasan, /Nama/);
  assert.match((await tambahUcapan(db, { projectId: 1, nama: 'Budi', pesan: '   ' }) as { alasan: string }).alasan, /kosong/);

  const h = await tambahUcapan(db, { projectId: 1, nama: '  Budi   Santoso ', pesan: '  Selamat  ya  ' });
  assert.equal(h.ok, true);
  if (!h.ok) return;
  assert.equal(h.ucapan.nama, 'Budi Santoso');
  assert.equal(h.ucapan.pesan, 'Selamat ya');
  assert.equal(h.ucapan.hidden, false);
});

test('ucapan: pesan dipotong 500 karakter, nama 80', async () => {
  await siapkan();
  const h = await tambahUcapan(db, { projectId: 1, nama: 'A'.repeat(120), pesan: 'B'.repeat(900) });
  assert.equal(h.ok, true);
  if (!h.ok) return;
  assert.equal(h.ucapan.nama.length, 80);
  assert.equal(h.ucapan.pesan.length, 500);
});

test('ucapan: yang disembunyikan hilang dari daftar tamu, tetap ada di dashboard', async () => {
  await siapkan();
  const a = await tambahUcapan(db, { projectId: 1, nama: 'Budi', pesan: 'Satu' });
  const b = await tambahUcapan(db, { projectId: 1, nama: 'Sari', pesan: 'Dua' });
  assert.equal(a.ok && b.ok, true);
  if (!a.ok || !b.ok) return;

  assert.equal((await daftarUcapan(db, 1)).length, 2);
  assert.equal(await sembunyikanUcapan(db, 1, a.ucapan.id, true), true);

  const tamu = await daftarUcapan(db, 1);
  assert.deepEqual(tamu.map((u) => u.nama), ['Sari']);
  const admin = await daftarUcapanAdmin(db, 1);
  assert.equal(admin.length, 2);
  assert.equal(admin.find((u) => u.nama === 'Budi')?.hidden, true);

  await sembunyikanUcapan(db, 1, a.ucapan.id, false);
  assert.equal((await daftarUcapan(db, 1)).length, 2);
});

test('ucapan: moderasi terbatas pada undangan yang benar', async () => {
  await siapkan();
  await db.query(`insert into projects (id, owner_tg_id) values (2, 0)`);
  const h = await tambahUcapan(db, { projectId: 1, nama: 'Budi', pesan: 'Halo' });
  assert.equal(h.ok, true);
  if (!h.ok) return;
  assert.equal(await sembunyikanUcapan(db, 2, h.ucapan.id, true), false, 'project lain tidak boleh menyembunyikan');
  assert.equal(await hapusUcapan(db, 2, h.ucapan.id), false);
  assert.equal(await hapusUcapan(db, 1, h.ucapan.id), true);
  assert.equal((await daftarUcapanAdmin(db, 1)).length, 0);
});

test('ucapan: id aneh tidak menyentuh apa pun', async () => {
  await siapkan();
  assert.equal(await sembunyikanUcapan(db, 1, 'abc', true), false);
  assert.equal(await hapusUcapan(db, 1, '1 OR 1=1'), false);
});

test('ucapan: tamu yang dihapus tidak menghapus ucapannya (guest_id jadi null)', async () => {
  await siapkan();
  const t = await tambahTamu(db, 1, { nama: 'Budi Santoso', kuota: 2 });
  assert.equal(t.ok, true);
  if (!t.ok) return;
  const h = await tambahUcapan(db, { projectId: 1, guestId: t.tamu.id, nama: 'Budi', pesan: 'Selamat' });
  assert.equal(h.ok, true);
  await db.query(`delete from guests where id = $1::bigint`, [t.tamu.id]);
  const semua = await daftarUcapan(db, 1);
  assert.equal(semua.length, 1);
  const [row] = await db.query<{ guest_id: string | null }>(`select guest_id from ucapan`);
  assert.equal(row.guest_id, null);
});

/* ---------- nomor meja ---------- */

test('tamu: nomor meja tersimpan dan bisa diubah', async () => {
  await siapkan();
  const t = await tambahTamu(db, 1, { nama: 'Budi Santoso', kuota: 2, nomorMeja: '  Meja  7 ' });
  assert.equal(t.ok, true);
  if (!t.ok) return;
  const [g] = await db.query<{ nomor_meja: string }>(`select nomor_meja from guests where id = $1::bigint`, [t.tamu.id]);
  assert.equal(g.nomor_meja, 'Meja 7', 'spasi ganda dirapikan');

  assert.equal((await ubahMejaTamu(db, 1, t.tamu.id, 'Meja 12')).ok, true);
  const [g2] = await db.query<{ nomor_meja: string }>(`select nomor_meja from guests where id = $1::bigint`, [t.tamu.id]);
  assert.equal(g2.nomor_meja, 'Meja 12');
});

test('tamu: ubah meja menolak id aneh dan undangan lain', async () => {
  await siapkan();
  await db.query(`insert into projects (id, owner_tg_id) values (2, 0)`);
  const t = await tambahTamu(db, 1, { nama: 'Budi Santoso', kuota: 1 });
  assert.equal(t.ok, true);
  if (!t.ok) return;
  assert.match((await ubahMejaTamu(db, 1, 'abc', 'Meja 1') as { alasan: string }).alasan, /tidak dikenal/);
  assert.match((await ubahMejaTamu(db, 2, t.tamu.id, 'Meja 1') as { alasan: string }).alasan, /tidak ditemukan/);
});

test('nomor meja terbaca di undangan tamu', async () => {
  await siapkan();
  const t = await tambahTamu(db, 1, { nama: 'Budi Santoso', kuota: 2, nomorMeja: 'Meja 7' });
  assert.equal(t.ok, true);
  if (!t.ok) return;
  await db.query(
    `update projects set published_config = draft_config, published_at = now() where id = 1`,
  );
  const u = await ambilUndangan(db, t.tamu.token);
  assert.ok(u);
  assert.equal(u.guest.nomorMeja, 'Meja 7');
  assert.equal(u.guest.nama, 'Budi Santoso');
});

/* ---------- QRIS ---------- */

test('qris terdaftar sebagai slot foto tunggal', () => {
  assert.equal(SLOT_FOTO.qris, 'qris_path');
  assert.ok((DAFTAR_SLOT as string[]).includes('qris'));
});

test('rakitIsi menyimpan dan menghapus qris_path', () => {
  const ganti = rakitIsi(new FormData(), [], null, { lama: { qris: '1/0/a.jpg' }, baru: { qris: '1/0/b.jpg' } });
  assert.equal(ganti.ok, true);
  assert.equal(ganti.ok && ganti.set.qris_path, '1/0/b.jpg');
  assert.deepEqual(ganti.ok && ganti.dibuang, ['1/0/a.jpg']);

  const f = new FormData();
  f.set('hapus_qris', '1');
  const hapus = rakitIsi(f, [], null, { lama: { qris: '1/0/b.jpg' }, baru: {} });
  assert.equal(hapus.ok && hapus.hapus.includes('qris_path'), true);
  assert.deepEqual(hapus.ok && hapus.dibuang, ['1/0/b.jpg']);
});

test('susunAcara membaca qris_path', () => {
  const a = susunAcara({ nama1: 'Rani', nama2: 'Dimas', qris_path: '1/0/q.webp' });
  assert.equal(a.qrisPath, '1/0/q.webp');
  assert.equal(susunAcara({}).qrisPath, '');
});
