import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { PGlite } from '@electric-sql/pglite';
import type { Db } from '../lib/db.ts';
import { ambilUndangan, simpanRsvp, checkin } from '../lib/undangan.ts';
import { ubahSesi } from '../lib/acara.ts';
import { ringkasan } from '../lib/dashboard.ts';

/* Alur utama satu undangan, dari link tamu sampai check-in.
   Ini pengganti uji manual: buka link -> RSVP -> QR -> scan -> tercatat. */

const pg = new PGlite();
const db: Db = { query: async (sql, params = []) => (await pg.query(sql, params as never[])).rows as never };
for (const f of fs.readdirSync(new URL('../supabase/migrations/', import.meta.url)).filter((x) => x.endsWith('.sql')).sort()) {
  await pg.exec(fs.readFileSync(new URL(`../supabase/migrations/${f}`, import.meta.url), 'utf8'));
}

const TOKEN = 't'.repeat(43);
const QR = 'q'.repeat(43);
const TOKEN_DIAM = 'p'.repeat(43);
const QR_DIAM = 'r'.repeat(43);
const PETUGAS = 901;

async function siapkan() {
  await pg.exec(`truncate audit, login_codes, rsvp, checkins, guests, event_sessions, members, projects restart identity cascade`);
  await db.query(
    `insert into projects (id, owner_tg_id, draft_config, published_config, published_at)
     values (1, 900, '{"nama1":"Rani","nama2":"Dimas"}'::jsonb, '{"nama1":"Rani","nama2":"Dimas"}'::jsonb, now())`,
  );
  await db.query(`insert into event_sessions (id, project_id, nama, mulai, lokasi) values (1, 1, 'Akad', now(), 'Masjid Al-Ikhlas')`);
  await db.query(`insert into members (project_id, tg_id, nama, peran) values (1, 900, 'Rani', 'pemilik'), (1, $1, 'Rio', 'petugas')`, [PETUGAS]);
  await db.query(
    `insert into guests (project_id, nama, kuota, token, qr_token) values (1, 'Budi', 2, $1, $2), (1, 'Sari', 1, $3, $4)`,
    [TOKEN, QR, TOKEN_DIAM, QR_DIAM],
  );
}

test('alur utama: buka link, RSVP, dapat QR, scan, tercatat', async () => {
  await siapkan();

  // 1. Tamu membuka tautan pribadi
  const u = await ambilUndangan(db, TOKEN);
  assert.ok(u, 'undangan terbaca dari token');
  assert.equal(u!.acara.nama1, 'Rani');
  assert.equal(u!.guest.nama, 'Budi');
  assert.equal(u!.sesi.length, 1);
  assert.equal(u!.guest.kuota, 2);

  // 2. RSVP hadir 2 orang
  const rsvp = await simpanRsvp(db, { token: TOKEN, sessionId: '1', status: 'hadir', jumlah: 2 });
  assert.equal(rsvp.ok, true);
  assert.equal((rsvp as { status: string }).status, 'hadir');
  assert.equal((rsvp as { jumlah: number }).jumlah, 2);

  // 3. Kuota tidak bisa dilanggar
  const lewat = await simpanRsvp(db, { token: TOKEN, sessionId: '1', status: 'hadir', jumlah: 3 });
  assert.equal(lewat.ok, false);

  // 4. Undangan menampilkan RSVP + QR setelah hadir
  const lagi = await ambilUndangan(db, TOKEN);
  assert.equal(lagi!.rsvp['1']?.status, 'hadir');
  assert.equal(lagi!.rsvp['1']?.jumlah, 2);
  assert.ok(lagi!.guest.qrToken);

  // 5. Petugas memindai QR
  const scan = await checkin(db, { qrToken: QR, sessionId: '1', petugasTgId: PETUGAS });
  assert.equal(scan.ok, true);
  if (scan.ok) {
    assert.equal(scan.hasil, 'baru');
    assert.equal(scan.nama, 'Budi');
    assert.equal(scan.orang, 2);
  }

  // 6. Scan ganda tidak menambah baris dan mengembalikan waktu pertama
  const ganda = await checkin(db, { qrToken: QR, sessionId: '1', petugasTgId: PETUGAS });
  assert.equal(ganda.ok, true);
  if (ganda.ok && scan.ok) {
    assert.equal(ganda.hasil, 'sudah');
    assert.equal(ganda.waktu, scan.waktu);
  }
  const [hitung] = await db.query<{ n: number }>(`select count(*)::int n from checkins where session_id = '1'`);
  assert.equal(hitung.n, 1);

  // 7. Dashboard menampilkan angka akhir
  const r = await ringkasan(db, 1);
  assert.equal(r.diundang, 2);
  assert.equal(r.hadir, 1);
  assert.equal(r.orangHadir, 2);
  assert.equal(r.sudahCheckin, 1);
});

test('scan ditolak untuk QR asing dan tamu yang belum RSVP', async () => {
  await siapkan();
  const asing = await checkin(db, { qrToken: 'x'.repeat(43), sessionId: '1', petugasTgId: PETUGAS });
  assert.equal(asing.ok, false);

  const belum = await checkin(db, { qrToken: QR_DIAM, sessionId: '1', petugasTgId: PETUGAS });
  assert.equal(belum.ok, false);
  if (!belum.ok) assert.match(belum.alasan, /belum RSVP/);
});

test('ubah sesi tidak menghapus RSVP yang sudah masuk', async () => {
  await siapkan();
  await simpanRsvp(db, { token: TOKEN, sessionId: '1', status: 'hadir', jumlah: 2 });
  const h = await ubahSesi(db, 1, { id: '1', nama: 'Akad Nikah', mulai: new Date(Date.now() + 86400000).toISOString(), lokasi: 'Masjid Baru' });
  assert.equal(h.ok, true);

  const u = await ambilUndangan(db, TOKEN);
  assert.equal(u!.sesi[0].nama, 'Akad Nikah');
  assert.equal(u!.rsvp['1']?.jumlah, 2, 'RSVP tetap menempel ke sesi yang sama');
});

test('hapus data tamu menghapus RSVP dan check-in-nya', async () => {
  await siapkan();
  await simpanRsvp(db, { token: TOKEN, sessionId: '1', status: 'hadir', jumlah: 2 });
  await checkin(db, { qrToken: QR, sessionId: '1', petugasTgId: PETUGAS });

  await db.query(`delete from guests where token = $1`, [TOKEN]);
  assert.equal(await ambilUndangan(db, TOKEN), null);

  const [sisa] = await db.query<{ rsvp: number; checkins: number }>(
    `select (select count(*)::int from rsvp) rsvp, (select count(*)::int from checkins) checkins`,
  );
  assert.equal(sisa.rsvp, 0);
  assert.equal(sisa.checkins, 0);
});
