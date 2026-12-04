import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { setujuiDraft } from './setuju-helper.ts';
import { PGlite } from '@electric-sql/pglite';
import type { Db } from '../lib/db.ts';
import { ambilAcara, simpanDraft, ubahTema, terbitkan, tambahSesi, hapusSesi } from '../lib/acara.ts';
import { checkinScope } from '../lib/checkin-scope.ts';

const pg = new PGlite();
const db: Db = { query: async (sql, params = []) => (await pg.query(sql, params as never[])).rows as never };
for (const f of fs.readdirSync(new URL('../supabase/migrations/', import.meta.url)).filter((x) => x.endsWith('.sql')).sort()) {
  await pg.exec(fs.readFileSync(new URL(`../supabase/migrations/${f}`, import.meta.url), 'utf8'));
}

async function siapkan() {
  await pg.exec(`truncate rsvp, checkins, audit, guests, event_sessions, members, projects restart identity cascade`);
  await db.query(`insert into projects (id, owner_tg_id, draft_config, published_config, published_at) values
    (1, 900, '{"nama1":"Rani","nama2":"Dimas"}'::jsonb, '{"nama1":"Rani","nama2":"Dimas"}'::jsonb, now()),
    (2, 950, '{"nama1":"A","nama2":"B"}'::jsonb, '{"nama1":"A","nama2":"B"}'::jsonb, now())`);
  await db.query(`insert into event_sessions (id, project_id, nama, mulai) values (1, 1, 'Resepsi', now()), (2, 2, 'Resepsi', now())`);
  await db.query(`insert into guests (id, project_id, nama, kuota, token, qr_token) values
    (1, 1, 'Budi', 2, $1, $2), (2, 2, 'Lain', 1, $3, $4)`,
    ['a'.repeat(40), 'q'.repeat(40), 'b'.repeat(40), 'r'.repeat(40)]);
  await db.query(`insert into rsvp (guest_id, session_id, status, jumlah_orang) values (1, 1, 'hadir', 2)`);
  await pg.exec(`select setval(pg_get_serial_sequence('projects','id'), (select coalesce(max(id),1) from projects))`);
  await pg.exec(`select setval(pg_get_serial_sequence('event_sessions','id'), (select coalesce(max(id),1) from event_sessions))`);
  await pg.exec(`select setval(pg_get_serial_sequence('guests','id'), (select coalesce(max(id),1) from guests))`);
}

test('draft disimpan tanpa mengubah versi terbit', async () => {
  await siapkan();
  assert.deepEqual(await simpanDraft(db, 1, { nama1: 'Rani A.', nama2: 'Dimas B.' }), { ok: true });
  const a = await ambilAcara(db, 1);
  assert.equal(a!.draft.nama1, 'Rani A.');
  assert.equal(a!.terbit!.nama1, 'Rani');
});

test('terbit menyalin draft ke versi terbit', async () => {
  await siapkan();
  await simpanDraft(db, 1, { nama1: 'Rani A.', nama2: 'Dimas B.' });
  await setujuiDraft(db, 1);
  assert.deepEqual(await terbitkan(db, 1), { ok: true });
  const a = await ambilAcara(db, 1);
  assert.equal(a!.terbit!.nama1, 'Rani A.');
  assert.ok(a!.publishedAt);
});

test('terbit ditolak tanpa sesi', async () => {
  await siapkan();
  await db.query(`delete from event_sessions where project_id = 1`);
  const h = await terbitkan(db, 1);
  assert.equal(h.ok, false);
});

test('check-in tidak bisa menyentuh tamu acara lain', async () => {
  await siapkan();
  const h = await checkinScope(db, { projectId: 1, sessionId: '1', petugasTgId: 900, guestId: '2' });
  assert.equal(h.ok, false);
});

test('check-in manual berhasil lalu mengembalikan waktu pertama', async () => {
  await siapkan();
  const satu = await checkinScope(db, { projectId: 1, sessionId: '1', petugasTgId: 901, guestId: '1' });
  assert.equal(satu.ok && satu.hasil, 'baru');
  const dua = await checkinScope(db, { projectId: 1, sessionId: '1', petugasTgId: 902, guestId: '1' });
  assert.equal(dua.ok && dua.hasil, 'sudah');
  if (!satu.ok || !dua.ok) assert.fail('check-in harus berhasil');
  assert.equal(satu.waktu, dua.waktu);
});

test('check-in lewat QR juga discoping ke acara', async () => {
  await siapkan();
  const h = await checkinScope(db, { projectId: 1, sessionId: '1', petugasTgId: 900, qrToken: 'q'.repeat(40) });
  assert.equal(h.ok, true);
  const salah = await checkinScope(db, { projectId: 1, sessionId: '1', petugasTgId: 900, qrToken: 'r'.repeat(40) });
  assert.equal(salah.ok, false);
});

test('sesi bisa ditambah lalu dihapus, dan tidak bisa lintas acara', async () => {
  await siapkan();
  const t = await tambahSesi(db, 1, { nama: 'Ngunduh Mantu', mulai: '2027-02-21T03:00:00Z', lokasi: 'Rumah' });
  assert.deepEqual(t, { ok: true });
  const a = await ambilAcara(db, 1);
  assert.equal(a!.sesi.length, 2);

  const salah = await hapusSesi(db, 2, a!.sesi[1].id);
  assert.equal(salah.ok, false, 'sesi acara lain tidak boleh terhapus');

  const h = await hapusSesi(db, 1, a!.sesi[1].id);
  assert.deepEqual(h, { ok: true });
  assert.equal((await ambilAcara(db, 1))!.sesi.length, 1);
});

test('sesi dengan waktu tidak sah ditolak', async () => {
  await siapkan();
  const h = await tambahSesi(db, 1, { nama: 'Sesi', mulai: 'bukan tanggal' });
  assert.equal(h.ok, false);
});

test('ubahTema hanya menulis draft dan baru berlaku setelah diterbitkan', async () => {
  await siapkan();
  assert.deepEqual(await ubahTema(db, 1, 'biru'), { ok: true });
  const [p] = await db.query<{ draft: unknown; terbit: unknown }>(`select draft_config draft, published_config terbit from projects where id = 1`);
  assert.equal((p.draft as { tema?: string }).tema, 'biru');
  assert.equal((p.terbit as { tema?: string }).tema, undefined, 'published_config tidak disentuh');
  assert.equal((await ubahTema(db, 1, 'ungu' as never)).ok, false);
  assert.equal((await ubahTema(db, 999, 'biru')).ok, false);
});
