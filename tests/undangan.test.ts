import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { PGlite } from '@electric-sql/pglite';
import type { Db } from '../lib/db.ts';
import { ambilUndangan, simpanRsvp, checkin } from '../lib/undangan.ts';

const TOKEN = 'u'.repeat(40);
const QR = 'q'.repeat(40);

const pg = new PGlite();
const db: Db = { query: async (sql, params = []) => (await pg.query(sql, params as never[])).rows as never };
for (const f of fs.readdirSync(new URL('../supabase/migrations/', import.meta.url)).filter((x) => x.endsWith('.sql')).sort()) {
  await pg.exec(fs.readFileSync(new URL(`../supabase/migrations/${f}`, import.meta.url), 'utf8'));
}
await pg.exec(`create role anon_tamu nologin; grant select on guests to anon_tamu;`);

async function siapkan() {
  await pg.exec(`truncate rsvp, checkins, audit, guests, event_sessions, members, projects restart identity cascade`);
  await db.query(
    `insert into projects (id, owner_tg_id, published_config, published_at)
     values (1, 900, $1::jsonb, now())`,
    [JSON.stringify({ nama1: 'Rani', nama2: 'Dimas', batas_rsvp: '2099-01-01T00:00:00Z' })],
  );
  await db.query(`insert into event_sessions (id, project_id, nama, mulai, lokasi) values (1, 1, 'Resepsi', '2027-02-20T11:30:00Z', 'Gedung A')`);
  await db.query(`insert into guests (id, project_id, nama, kategori, kuota, token, qr_token) values (1, 1, 'Budi Santoso', 'Keluarga', 2, $1, $2)`, [TOKEN, QR]);
  await db.query(`insert into members (project_id, tg_id, nama, peran) values (1, 900, 'Rani', 'pemilik')`);
  return { pg, db };
  await pg.exec(`select setval(pg_get_serial_sequence('projects','id'), (select coalesce(max(id),1) from projects))`);
  await pg.exec(`select setval(pg_get_serial_sequence('event_sessions','id'), (select coalesce(max(id),1) from event_sessions))`);
  await pg.exec(`select setval(pg_get_serial_sequence('guests','id'), (select coalesce(max(id),1) from guests))`);
}

test('undangan terbit bisa dibaca lewat token', async () => {
  const { db } = await siapkan();
  const u = await ambilUndangan(db, TOKEN);
  assert.ok(u);
  assert.equal(u!.guest.nama, 'Budi Santoso');
  assert.equal(u!.acara.nama1, 'Rani');
  assert.equal(u!.sesi.length, 1);
});

test('draft yang belum terbit tidak bisa dibuka', async () => {
  const { db } = await siapkan();
  await db.query(`update projects set published_at = null`);
  assert.equal(await ambilUndangan(db, TOKEN), null);
});

test('token salah tidak menemukan apa pun', async () => {
  const { db } = await siapkan();
  assert.equal(await ambilUndangan(db, 'x'.repeat(40)), null);
});

test('RSVP tersimpan dan bisa diubah tanpa menggandakan baris', async () => {
  const { db } = await siapkan();
  const pertama = await simpanRsvp(db, { token: TOKEN, sessionId: '1', status: 'hadir', jumlah: 2 });
  assert.equal(pertama.ok, true);
  assert.equal((pertama as { jumlah: number }).jumlah, 2);
  const kedua = await simpanRsvp(db, { token: TOKEN, sessionId: '1', status: 'hadir', jumlah: 1 });
  assert.equal(kedua.ok, true);
  assert.equal((kedua as { jumlah: number }).jumlah, 1);
  const rows = await db.query<{ n: string; jumlah: number }>(`select count(*)::text n, max(jumlah_orang) jumlah from rsvp`);
  assert.equal(rows[0].n, '1');
  assert.equal(Number(rows[0].jumlah), 1);
});

test('jumlah orang di atas kuota ditolak', async () => {
  const { db } = await siapkan();
  const hasil = await simpanRsvp(db, { token: TOKEN, sessionId: '1', status: 'hadir', jumlah: 3 });
  assert.equal(hasil.ok, false);
});

test('trigger kuota tetap menjaga walau SQL langsung', async () => {
  const { db } = await siapkan();
  await assert.rejects(() => db.query(`insert into rsvp (guest_id, session_id, status, jumlah_orang) values (1, 1, 'hadir', 5)`));
});

test('RSVP setelah batas waktu ditolak', async () => {
  const { db } = await siapkan();
  const hasil = await simpanRsvp(db, { token: TOKEN, sessionId: '1', status: 'hadir', jumlah: 1, sekarang: new Date('2100-01-01T00:00:00Z') });
  assert.equal(hasil.ok, false);
});

test('check-in pertama tercatat, kedua mengembalikan waktu pertama', async () => {
  const { db } = await siapkan();
  await simpanRsvp(db, { token: TOKEN, sessionId: '1', status: 'hadir', jumlah: 2 });
  const satu = await checkin(db, { qrToken: QR, sessionId: '1', petugasTgId: 901 });
  assert.equal(satu.ok, true);
  assert.equal(satu.ok && satu.hasil, 'baru');
  const dua = await checkin(db, { qrToken: QR, sessionId: '1', petugasTgId: 902 });
  assert.equal(dua.ok, true);
  assert.equal(dua.ok && dua.hasil, 'sudah');
  assert.equal(dua.ok && satu.ok && dua.waktu, satu.waktu);
  const rows = await db.query<{ n: string }>(`select count(*)::text n from checkins`);
  assert.equal(rows[0].n, '1');
});

test('check-in ditolak bila tamu belum RSVP hadir', async () => {
  const { db } = await siapkan();
  const hasil = await checkin(db, { qrToken: QR, sessionId: '1', petugasTgId: 901 });
  assert.equal(hasil.ok, false);
});

test('RLS menolak akses langsung sebagai anon', async () => {
  const { pg, db } = await siapkan();
  await pg.exec(`set role anon_tamu`);
  const rows = await pg.query<{ n: string }>(`select count(*)::text n from guests`);
  assert.equal(rows.rows[0].n, '0');
  await pg.exec(`reset role`);
  const rows2 = await db.query<{ n: string }>(`select count(*)::text n from guests`);
  assert.equal(rows2[0].n, '1');
});


test('tema biru dan profil mempelai dibaca dari published_config', async () => {
  const { db } = await siapkan();
  await db.query(`update projects set published_config = $1::jsonb where id = 1`, [JSON.stringify({
    nama1: 'Choirul', nama2: 'Aisyah', tema: 'biru', tagline: 'The Wedding of',
    quote_teks: 'Kutipan', quote_sumber: 'QS. Ar-Rum: 21',
    mempelai1: { nama: 'Choirul, S.Kom.', ortu: 'Putra Bpk. Fauzi', ig: '@choirul' },
    mempelai2: { nama: 'Aisyah, S.Pd.', ortu: 'Putri Bpk. Hendra', ig: '@aisyah' },
    dresscode: 'Batik', maps_url: 'https://maps.example/x', live_url: 'https://youtu.be/x',
    galeri: ['https://contoh/1.jpg', 123, 'https://contoh/2.jpg'],
    rekening: { bank: 'Bank BSI', nomor: '7123', atasNama: 'Choirul' },
    kado_alamat: 'Jl. Contoh 1',
    kisah: [{ tahun: '2022', judul: 'Awal', teks: 'Ketemu' }, { tahun: 2026 }],
    galeri_keterangan: ['Satu', 5, 'Dua'],
    protokol: 'Datang 15 menit lebih awal.',
    parkir: 'Parkir di timur.',
    turut: ['Kel. Fauzi', 7],
    quote_penutup: 'Dua hati, satu tujuan.',
    video_url: 'https://youtu.be/prewed',
    musik_label: 'Akustik',
  })]);

  const u = await ambilUndangan(db, TOKEN);
  assert.equal(u?.acara.tema, 'biru');
  assert.equal(u?.acara.mempelai1.ig, '@choirul');
  assert.equal(u?.acara.dresscode, 'Batik');
  assert.equal(u?.acara.liveUrl, 'https://youtu.be/x');
  assert.deepEqual(u?.acara.galeri, ['https://contoh/1.jpg', 'https://contoh/2.jpg']);
  assert.equal(u?.acara.rekening?.bank, 'Bank BSI');
  assert.equal(u?.acara.kisah.length, 2);
  assert.equal(u?.acara.kisah[0].judul, 'Awal');
  assert.equal(u?.acara.kisah[1].tahun, '2026');
  assert.deepEqual(u?.acara.galeriKeterangan, ['Satu', 'Dua']);
  assert.deepEqual(u?.acara.turut, ['Kel. Fauzi']);
  assert.equal(u?.acara.protokol, 'Datang 15 menit lebih awal.');
  assert.equal(u?.acara.parkir, 'Parkir di timur.');
  assert.equal(u?.acara.quotePenutup, 'Dua hati, satu tujuan.');
  assert.equal(u?.acara.videoUrl, 'https://youtu.be/prewed');
  assert.equal(u?.acara.musikLabel, 'Akustik');
});

test('tanpa konfigurasi tema, bawaan boarding dan galeri kosong', async () => {
  const { db } = await siapkan();
  const u = await ambilUndangan(db, TOKEN);
  assert.equal(u?.acara.tema, 'boarding');
  assert.deepEqual(u?.acara.galeri, []);
  assert.equal(u?.acara.rekening, null);
  assert.equal(u?.acara.mempelai1.nama, 'Rani');
});
