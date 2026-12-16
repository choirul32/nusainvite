import test from 'node:test';
import assert from 'node:assert/strict';
import {
  hashDraft, pastikanTokenPratinjau, putarTokenPratinjau, statusPersetujuan, bolehTerbit, UMUR_PRATINJAU_HARI,
  setujuiLewatToken, mintaRevisiLewatToken, siapkanPratinjau, kirimPratinjau as kirimPratinjauAsli, adaKlienTelegram,
} from '../lib/persetujuan.ts';
import { terbitkan, simpanDraft } from '../lib/acara.ts';
import { catatRevisi, daftarRevisi, selesaikanRevisi, bagianSah, BAGIAN } from '../lib/revisi.ts';

/* Fase 3.1: persetujuan klien TANPA akun, lewat tautan pratinjau bertoken.
   Aturan hash harus identik dengan jalur Telegram — itu yang dikunci di sini. */

import { siapkanDb } from './bantu.ts';
const { pg, db } = await siapkanDb();

async function siapkan() {
  await pg.exec(`truncate ucapan, revisi, rsvp, checkins, audit, guests, event_sessions, members, orders, projects restart identity cascade`);
  await db.query(
    `insert into projects (id, owner_tg_id, slug, draft_config)
     values (1, 0, 'rani-dimas', '{"nama1":"Rani","nama2":"Dimas","tema":"boarding-pass"}'::jsonb)`,
  );
  await db.query(`insert into event_sessions (project_id, nama, mulai) values (1, 'Akad', '2027-02-20T02:00:00Z')`);
  await db.query(`insert into orders (project_id, kode, harga, status) values (1, 'NI-AAAAA', 49000, 'lunas')`);
  await pg.exec(`select setval(pg_get_serial_sequence('projects','id'), 1)`);
}

/* Meniru admin mengirim pratinjau: isi pratinjau_hash + waktu kirim. */
async function kirimPratinjau() {
  const hash = await hashDraft(db, 1);
  await db.query(
    `update projects set pratinjau_hash = $2, pratinjau_dikirim_pada = now(), revisi_pada = null where id = $1`,
    [1, hash],
  );
  const token = await pastikanTokenPratinjau(db, 1);
  return { token, hash16: (hash || '').slice(0, 16) };
}

/* ---------- bagian revisi ---------- */

test('bagian revisi yang dikenal saja', () => {
  for (const b of BAGIAN) assert.equal(bagianSah(b), true, b);
  assert.equal(bagianSah('warna'), false);
  assert.equal(bagianSah(''), false);
  assert.equal(bagianSah(null), false);
});

test('catatRevisi menolak catatan terlalu pendek', async () => {
  await siapkan();
  assert.match((await catatRevisi(db, 1, 'galeri', '  a ') as { alasan: string }).alasan, /minimal 3/);
  assert.equal((await catatRevisi(db, 1, 'galeri', 'tambah 2 foto')).ok, true);
});

test('daftarRevisi mengurutkan yang terbuka lebih dulu', async () => {
  await siapkan();
  const a = await catatRevisi(db, 1, 'galeri', 'tambah foto');
  const b = await catatRevisi(db, 1, 'acara', 'geser jam');
  assert.equal(a.ok && b.ok, true);
  if (!a.ok || !b.ok) return;
  assert.equal(await selesaikanRevisi(db, 1, a.revisi.id), true);
  const semua = await daftarRevisi(db, 1);
  assert.equal(semua[0].status, 'terbuka', 'yang terbuka di atas');
  assert.equal(semua[1].status, 'selesai');
});

test('selesaikanRevisi tidak menyentuh undangan lain dan tidak dua kali', async () => {
  await siapkan();
  await db.query(`insert into projects (id, owner_tg_id) values (2, 0)`);
  const a = await catatRevisi(db, 1, 'musik', 'ganti lagu');
  assert.equal(a.ok, true);
  if (!a.ok) return;
  assert.equal(await selesaikanRevisi(db, 2, a.revisi.id), false, 'project lain');
  assert.equal(await selesaikanRevisi(db, 1, a.revisi.id), true);
  assert.equal(await selesaikanRevisi(db, 1, a.revisi.id), false, 'sudah selesai');
});

/* ---------- setuju lewat token ---------- */

test('setuju lewat token berhasil setelah pratinjau dikirim', async () => {
  await siapkan();
  const { token, hash16 } = await kirimPratinjau();
  assert.equal(await statusPersetujuan(db, 1), 'menunggu');

  const h = await setujuiLewatToken(db, { token, hashAwal: hash16 });
  assert.equal(h.ok, true);
  assert.equal(await statusPersetujuan(db, 1), 'disetujui');
  assert.equal(await bolehTerbit(db, 1), true);

  const [p] = await db.query<{ setuju_oleh: string }>(`select setuju_oleh from projects where id = 1`);
  assert.equal(p.setuju_oleh, 'pratinjau-token', 'jalur persetujuan tercatat');

  assert.deepEqual(await terbitkan(db, 1), { ok: true }, 'klien menyetujui → terbit boleh');
});

test('token tidak sah atau tidak dikenal ditolak', async () => {
  await siapkan();
  const { hash16 } = await kirimPratinjau();
  assert.match((await setujuiLewatToken(db, { token: 'pendek', hashAwal: hash16 }) as { alasan: string }).alasan, /tidak sah/);
  assert.match(
    (await setujuiLewatToken(db, { token: 'x'.repeat(43), hashAwal: hash16 }) as { alasan: string }).alasan,
    /tidak ditemukan/,
  );
});

test('setuju ditolak bila pratinjau belum dikirim', async () => {
  await siapkan();
  const token = await pastikanTokenPratinjau(db, 1);
  const hash = await hashDraft(db, 1);
  const h = await setujuiLewatToken(db, { token, hashAwal: (hash || '').slice(0, 16) });
  assert.equal(h.ok, false);
  assert.match((h as { alasan: string }).alasan, /belum ada pratinjau yang dikirim/i);
});

test('setuju ditolak bila draft berubah setelah pratinjau dikirim', async () => {
  await siapkan();
  const { token, hash16 } = await kirimPratinjau();
  await simpanDraft(db, 1, { nama1: 'Rani Baru', nama2: 'Dimas' });
  const h = await setujuiLewatToken(db, { token, hashAwal: hash16 });
  assert.equal(h.ok, false);
  assert.match((h as { alasan: string }).alasan, /sudah berubah|tidak berlaku/);
});

test('setuju dengan hash lama ditolak setelah pratinjau dikirim ulang', async () => {
  await siapkan();
  const lama = await kirimPratinjau();
  await simpanDraft(db, 1, { nama1: 'Rani X', nama2: 'Dimas' });
  await kirimPratinjau();
  assert.equal((await setujuiLewatToken(db, { token: lama.token, hashAwal: lama.hash16 })).ok, false);
});

/* ---------- revisi lewat token ---------- */

test('revisi lewat token mencatat per bagian dan mencabut persetujuan', async () => {
  await siapkan();
  const { token, hash16 } = await kirimPratinjau();
  await setujuiLewatToken(db, { token, hashAwal: hash16 });
  assert.equal(await bolehTerbit(db, 1), true);

  const h = await mintaRevisiLewatToken(db, {
    token,
    bagian: [
      { bagian: 'galeri', catatan: 'tambah 2 foto lagi' },
      { bagian: 'mempelai', catatan: 'nama ortu salah' },
      { bagian: 'teks', catatan: '   ' },
    ],
  });
  assert.equal(h.ok, true);
  assert.equal(h.jumlah, 2, 'bagian kosong tidak dicatat');

  const semua = await daftarRevisi(db, 1);
  assert.equal(semua.length, 2);
  assert.equal(await bolehTerbit(db, 1), false, 'revisi mencabut persetujuan');
});

test('revisi tanpa catatan sama sekali ditolak', async () => {
  await siapkan();
  const { token } = await kirimPratinjau();
  const h = await mintaRevisiLewatToken(db, { token, bagian: [{ bagian: 'galeri', catatan: '  ' }] });
  assert.equal(h.ok, false);
  assert.match((h as { alasan: string }).alasan, /perlu diubah/);
});

test('revisi dengan token tidak dikenal ditolak', async () => {
  await siapkan();
  const h = await mintaRevisiLewatToken(db, { token: 'x'.repeat(43), bagian: [{ bagian: 'galeri', catatan: 'tambah foto' }] });
  assert.equal(h.ok, false);
});

test('setuju ditolak setelah revisi, sampai pratinjau baru dikirim', async () => {
  await siapkan();
  const pertama = await kirimPratinjau();
  await mintaRevisiLewatToken(db, { token: pertama.token, bagian: [{ bagian: 'galeri', catatan: 'tambah foto' }] });

  const ditolak = await setujuiLewatToken(db, { token: pertama.token, hashAwal: pertama.hash16 });
  assert.equal(ditolak.ok, false);
  assert.match((ditolak as { alasan: string }).alasan, /revisi/i);

  const kedua = await kirimPratinjau();
  assert.equal((await setujuiLewatToken(db, { token: kedua.token, hashAwal: kedua.hash16 })).ok, true);
});

test('tautan pratinjau kedaluwarsa setelah 14 hari', async () => {
  await siapkan();
  const { token, hash16 } = await kirimPratinjau();
  await db.query(
    `update projects set pratinjau_token_dibuat = now() - interval '${UMUR_PRATINJAU_HARI + 1} days' where id = 1`,
  );
  const h = await setujuiLewatToken(db, { token, hashAwal: hash16 });
  assert.equal(h.ok, false);
  assert.match((h as { alasan: string }).alasan, /kedaluwarsa/);
  const r = await mintaRevisiLewatToken(db, { token, bagian: [{ bagian: 'galeri', catatan: 'tambah foto' }] });
  assert.equal(r.ok, false);
});

test('putar token: tautan lama mati, tautan baru sah', async () => {
  await siapkan();
  const lama = await kirimPratinjau();
  const baru = await putarTokenPratinjau(db, 1);
  assert.notEqual(baru, lama.token);
  const ditolak = await setujuiLewatToken(db, { token: lama.token, hashAwal: lama.hash16 });
  assert.equal(ditolak.ok, false);
  // hash masih hash draft terakhir; token baru harus bisa dipakai.
  const hash = await hashDraft(db, 1);
  assert.equal((await setujuiLewatToken(db, { token: baru, hashAwal: (hash || '').slice(0, 16) })).ok, true);
});

/* ---------- siapkanPratinjau: klien WA tanpa Telegram ---------- */

test('siapkanPratinjau mencatat hash dan waktu tanpa bot/member, lalu klien WA bisa ACC', async () => {
  await siapkan();
  assert.equal(await statusPersetujuan(db, 1), 'belum');
  const h = await siapkanPratinjau(db, 1, { putar: true });
  assert.equal(h.ok, true);
  if (!h.ok) return;
  assert.equal(await statusPersetujuan(db, 1), 'menunggu');
  const [a] = await db.query<{ n: string }>(`select count(*)::text n from audit where aksi = 'acara.kirim_pratinjau'`);
  assert.equal(a.n, '1');
  const r = await setujuiLewatToken(db, { token: h.token, hashAwal: h.hash16 });
  assert.equal(r.ok, true);
  assert.equal(await bolehTerbit(db, 1), true);
});

test('kirimPratinjau tanpa member klien tetap mencatat pratinjau, klien WA bisa ACC', async () => {
  await siapkan();
  const r = await kirimPratinjauAsli({ db, botToken: 'tkn', appUrl: 'https://x.test', fetchImpl: (async () => { throw new Error('tidak boleh kirim'); }) as never }, 1);
  assert.equal(r.ok, false);
  assert.equal(await adaKlienTelegram(db, 1), false);
  assert.equal(await statusPersetujuan(db, 1), 'menunggu');
  const [p] = await db.query<{ t: string }>(`select pratinjau_token t from projects where id = 1`);
  const hash = (await hashDraft(db, 1)) || '';
  assert.equal((await setujuiLewatToken(db, { token: p.t, hashAwal: hash.slice(0, 16) })).ok, true);
});

test('siapkanPratinjau acara tidak ada gagal', async () => {
  await siapkan();
  assert.equal((await siapkanPratinjau(db, 999)).ok, false);
});
