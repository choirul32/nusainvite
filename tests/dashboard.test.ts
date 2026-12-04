import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { PGlite } from '@electric-sql/pglite';
import type { Db } from '../lib/db.ts';
import { ringkasan, daftarTamu } from '../lib/dashboard.ts';
import { cariAnggota } from '../lib/anggota.ts';

const pg = new PGlite();
const db: Db = { query: async (sql, params = []) => (await pg.query(sql, params as never[])).rows as never };
for (const f of fs.readdirSync(new URL('../supabase/migrations/', import.meta.url)).filter((x) => x.endsWith('.sql')).sort()) {
  await pg.exec(fs.readFileSync(new URL(`../supabase/migrations/${f}`, import.meta.url), 'utf8'));
}

async function siapkan() {
  await pg.exec(`truncate rsvp, checkins, audit, guests, event_sessions, members, projects restart identity cascade`);
  await db.query(`insert into projects (id, owner_tg_id, published_config, published_at) values (1, 900, '{"nama1":"Rani","nama2":"Dimas"}'::jsonb, now())`);
  await db.query(`insert into event_sessions (id, project_id, nama, mulai) values (1, 1, 'Akad', now()), (2, 1, 'Resepsi', now())`);
  await db.query(`insert into members (project_id, tg_id, nama, peran) values (1, 900, 'Rani', 'pemilik'), (1, 901, 'Rio', 'petugas')`);
  await db.query(`insert into guests (id, project_id, nama, kategori, kuota, token, qr_token, dibuka_pada) values
    (1, 1, 'Budi Santoso', 'Keluarga', 2, $1, $2, now()),
    (2, 1, 'Sari Wulandari', 'Teman kantor', 1, $3, $4, null),
    (3, 1, 'Andi Pratama', 'Teman kuliah', 2, $5, $6, null)`,
    ['a'.repeat(40), 'q'.repeat(40), 'b'.repeat(40), 'r'.repeat(40), 'c'.repeat(40), 's'.repeat(40)]);
  await db.query(`insert into rsvp (guest_id, session_id, status, jumlah_orang) values (1, 2, 'hadir', 2), (2, 2, 'tidak', 0)`);
  await db.query(`insert into checkins (guest_id, session_id, petugas_tg_id) values (1, 2, 901)`);
  await pg.exec(`select setval(pg_get_serial_sequence('projects','id'), (select coalesce(max(id),1) from projects))`);
  await pg.exec(`select setval(pg_get_serial_sequence('event_sessions','id'), (select coalesce(max(id),1) from event_sessions))`);
  await pg.exec(`select setval(pg_get_serial_sequence('guests','id'), (select coalesce(max(id),1) from guests))`);
}

test('ringkasan menghitung tamu, RSVP, dan check-in', async () => {
  await siapkan();
  const r = await ringkasan(db, 1);
  assert.equal(r.diundang, 3);
  assert.equal(r.dibuka, 1);
  assert.equal(r.hadir, 1);
  assert.equal(r.tidak, 1);
  assert.equal(r.belum, 1);
  assert.equal(r.orangHadir, 2);
  assert.equal(r.sudahCheckin, 1);
  const resepsi = r.sesi.find((s) => s.nama === 'Resepsi')!;
  assert.equal(resepsi.orang, 2);
  assert.equal(resepsi.checkin, 1);
});

test('tamu hadir di dua sesi dihitung sekali, orang diambil dari sesi terakhir', async () => {
  await siapkan();
  await db.query(`insert into rsvp (guest_id, session_id, status, jumlah_orang) values (1, 1, 'hadir', 2)`);
  const r = await ringkasan(db, 1);
  assert.equal(r.hadir, 1, 'satu tamu, dua baris rsvp');
  assert.equal(r.orangHadir, 2, 'sesi terakhir (Resepsi)');
});

test('daftar tamu bisa dicari dan membawa status RSVP', async () => {
  await siapkan();
  const semua = await daftarTamu(db, 1);
  assert.equal(semua.length, 3);
  const budi = semua.find((t) => t.nama === 'Budi Santoso')!;
  assert.equal(budi.status, 'hadir');
  assert.equal(budi.dibuka, true);
  const cari = await daftarTamu(db, 1, 'sari');
  assert.equal(cari.length, 1);
  assert.equal(cari[0].status, 'tidak');
});

test('tamu yang dihapus tidak dihitung', async () => {
  await siapkan();
  await db.query(`update guests set dihapus_pada = now() where id = 3`);
  const r = await ringkasan(db, 1);
  assert.equal(r.diundang, 2);
  assert.equal((await daftarTamu(db, 1)).length, 2);
});

test('hanya ID Telegram terdaftar yang dikenali', async () => {
  await siapkan();
  const a = await cariAnggota(db, 900);
  assert.equal(a?.peran, 'pemilik');
  assert.equal(a?.projectId, 1);
  assert.equal((await cariAnggota(db, 901))?.peran, 'petugas');
  assert.equal(await cariAnggota(db, 12345), null);
});

test('status tamu bisa dihitung per sesi (check-in Akad tak terpengaruh jawaban Resepsi)', async () => {
  await siapkan();
  // Budi hadir di Akad (lama), lalu berubah jadi tidak hadir di Resepsi (terbaru).
  await db.query(`insert into rsvp (guest_id, session_id, status, jumlah_orang, diubah_pada) values (1, 1, 'hadir', 2, now() - interval '1 day')`);
  await db.query(`update rsvp set status = 'tidak', jumlah_orang = 0, diubah_pada = now() where guest_id = 1 and session_id = 2`);

  const budi = async (sesi: string) => (await daftarTamu(db, 1, 'budi', 10, '', sesi))[0].status;
  assert.equal(await budi(''), 'tidak', 'tanpa sesi: jawaban terbaru di sesi mana pun');
  assert.equal(await budi('1'), 'hadir', 'Akad: hadir');
  assert.equal(await budi('2'), 'tidak', 'Resepsi: tidak');

  const hadirAkad = await daftarTamu(db, 1, '', 50, 'hadir', '1');
  assert.deepEqual(hadirAkad.map((t) => t.nama), ['Budi Santoso']);
});

test('daftar tamu bisa dipaging dengan urutan stabil', async () => {
  await siapkan();
  const nama = (r: { nama: string }[]) => r.map((t) => t.nama);
  const semua = nama(await daftarTamu(db, 1, '', 50));
  assert.equal(semua.length, 3);
  assert.deepEqual(nama(await daftarTamu(db, 1, '', 2, '', '', 0)), semua.slice(0, 2));
  assert.deepEqual(nama(await daftarTamu(db, 1, '', 2, '', '', 2)), semua.slice(2));
  assert.deepEqual(await daftarTamu(db, 1, '', 2, '', '', 4), []);
});
