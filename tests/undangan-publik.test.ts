import test from 'node:test';
import assert from 'node:assert/strict';
import { ambilPublik, ambilPublikNama, slugSah, tautanSlug, POLA_SLUG } from '../lib/undangan-publik.ts';
import { tambahUcapan } from '../lib/ucapan.ts';

/* Fase 2.4: rute publik. Yang diuji di sini adalah semua keadaan "tidak boleh tampil",
   karena itu yang paling mudah salah dan paling berbahaya kalau bocor. */

import { siapkanDb } from './bantu.ts';
const { pg, db } = await siapkanDb();

const TOKEN = 't'.repeat(40);
const SLUG = 'rani-dimas';

async function siapkan(opsi: {
  slug?: string | null;
  terbit?: boolean;
  arsip?: boolean;
  expires?: string | null;
  order?: 'lunas' | 'menunggu_bayar' | 'tanpa';
  template?: string;
} = {}) {
  const {
    slug = SLUG, terbit = true, arsip = false,
    expires = null, order = 'lunas', template = 'boarding-pass',
  } = opsi;

  await pg.exec(`truncate ucapan, revisi, rsvp, checkins, audit, guests, event_sessions, members, orders, projects restart identity cascade`);
  const config = JSON.stringify({ nama1: 'Rani', nama2: 'Dimas', galeri: ['1/0/a.jpg'] });
  await db.query(
    `insert into projects (id, owner_tg_id, slug, template_kode, draft_config, published_config, published_at, expires_at, diarsip_pada)
     values (1, 0, $1, $2, $3::text::jsonb, $4::text::jsonb, $5, $6, $7)`,
    [
      slug, template,
      config,
      terbit ? config : null,
      terbit ? new Date().toISOString() : null,
      expires,
      arsip ? new Date().toISOString() : null,
    ],
  );
  await db.query(`insert into event_sessions (project_id, nama, mulai) values (1, 'Akad', '2027-02-20T02:00:00Z')`);
  await db.query(
    `insert into guests (id, project_id, nama, kategori, kuota, token, qr_token, nomor_meja)
     values (1, 1, 'Budi Santoso', 'Keluarga', 2, $1, $2, 'Meja 7')`,
    [TOKEN, 'q'.repeat(40)],
  );
  if (order !== 'tanpa') {
    await db.query(
      `insert into orders (project_id, kode, harga, status) values (1, 'NI-AAAAA', 49000, $1)`,
      [order],
    );
  }
  await pg.exec(`select setval(pg_get_serial_sequence('projects','id'), 1)`);
}

/* ---------- slug ---------- */

test('slug yang sah dan tidak sah', () => {
  assert.equal(slugSah('rani-dimas'), true);
  assert.equal(slugSah('a-b'), true);
  assert.equal(slugSah('ab'), false, 'terlalu pendek');
  assert.equal(slugSah('Rani-Dimas'), false, 'huruf besar ditolak');
  assert.equal(slugSah('-rani'), false);
  assert.equal(slugSah('rani--dimas'), true, 'garis ganda masih format sah');
  assert.equal(slugSah('rani_dimas'), false);
  assert.equal(slugSah('a'.repeat(41)), false, 'terlalu panjang');
  assert.equal(slugSah(''), false);
  assert.equal(POLA_SLUG.test('../etc/passwd'), false);
});

/* ---------- tanpa token (undangan umum) ---------- */

test('undangan umum tampil bila terbit dan lunas', async () => {
  await siapkan();
  const h = await ambilPublik(db, SLUG, null);
  assert.ok(h);
  assert.equal(h.projectId, 1);
  assert.equal(h.templateKode, 'boarding-pass');
  assert.equal(h.props.tamu, null, 'tanpa token tidak ada nama tamu');
  assert.equal(h.props.aksiRsvp, null, 'tanpa token tidak ada form');
  assert.equal(h.props.bisaRsvp, false);
  assert.equal(h.tokenTamu, null);
  assert.equal(h.props.sesi.length, 1);
  assert.ok(h.props.sesi[0].waktuTeks.length > 0);
});

test('undangan umum: umpan ucapan ikut tampil', async () => {
  await siapkan();
  await tambahUcapan(db, { projectId: 1, nama: 'Sari', pesan: 'Selamat!' });
  const h = await ambilPublik(db, SLUG, null);
  assert.equal(h?.props.ucapan.length, 1);
  assert.match(h?.props.ucapan[0].waktu || '', /\d/);
});

test('undangan umum tidak tampil bila belum terbit / terarsip / kedaluwarsa', async () => {
  await siapkan({ terbit: false });
  assert.equal(await ambilPublik(db, SLUG, null), null, 'belum terbit');

  await siapkan({ arsip: true });
  assert.equal(await ambilPublik(db, SLUG, null), null, 'diarsipkan');

  await siapkan({ expires: new Date(Date.now() - 86_400_000).toISOString() });
  assert.equal(await ambilPublik(db, SLUG, null), null, 'kedaluwarsa');

  await siapkan({ expires: new Date(Date.now() + 86_400_000).toISOString() });
  assert.ok(await ambilPublik(db, SLUG, null), 'masih dalam masa aktif');
});

test('undangan umum tidak tampil bila order belum lunas, tetapi project tanpa order boleh', async () => {
  await siapkan({ order: 'menunggu_bayar' });
  assert.equal(await ambilPublik(db, SLUG, null), null);

  await siapkan({ order: 'tanpa' });
  assert.ok(await ambilPublik(db, SLUG, null), 'dibuat admin tanpa order dianggap aktif');
});

test('slug tidak ada atau salah format ditolak', async () => {
  await siapkan();
  assert.equal(await ambilPublik(db, 'tidak-ada', null), null);
  assert.equal(await ambilPublik(db, 'RANI-DIMAS', null), null);
  assert.equal(await ambilPublik(db, '../x', null), null);
});

/* ---------- dengan token (tamu) ---------- */

test('token tamu menampilkan nama, nomor meja, dan form RSVP', async () => {
  await siapkan();
  const h = await ambilPublik(db, SLUG, TOKEN);
  assert.ok(h);
  assert.equal(h.props.tamu?.nama, 'Budi Santoso');
  assert.equal(h.props.tamu?.nomorMeja, 'Meja 7');
  assert.ok(h.props.tamu?.qrUrl);
  assert.ok(h.props.aksiRsvp);
  assert.equal(h.props.bisaRsvp, true);
  assert.equal(h.tokenTamu, TOKEN);
  assert.equal(h.props.tautan.slug, SLUG);
  assert.match(h.props.tautan.foto('galeri', 0), new RegExp(`^/${SLUG}/to/${TOKEN}/foto/0$`));
  assert.equal(h.props.tautan.qr, `/${SLUG}/to/${TOKEN}/qr`);
});

test('token acara lain di slug yang salah ditolak', async () => {
  await siapkan();
  assert.equal(await ambilPublik(db, 'nama-lain', TOKEN), null);
});

test('token tidak sah ditolak tanpa menyentuh database', async () => {
  await siapkan();
  assert.equal(await ambilPublik(db, SLUG, 'pendek'), null);
  assert.equal(await ambilPublik(db, SLUG, '../../etc'), null);
});

test('token tamu tidak bisa membuka undangan yang belum terbit', async () => {
  await siapkan({ terbit: false });
  assert.equal(await ambilPublik(db, SLUG, TOKEN), null);
});

test('data lama tanpa slug tidak bisa diakses lewat slug apa pun', async () => {
  await siapkan({ slug: null });
  assert.equal(await ambilPublik(db, SLUG, TOKEN), null);
  assert.equal(await ambilPublik(db, 'undangan', null), null);
});

/* ---------- tautan nama (?to=) ---------- */

test('?to=nama mempersonalisasi tanpa membocorkan token', async () => {
  await siapkan();
  const h = await ambilPublikNama(db, SLUG, 'budi');
  assert.ok(h);
  assert.equal(h.props.tamu?.nama, 'Budi Santoso');
  assert.equal(h.props.tamu?.nomorMeja, 'Meja 7');
  assert.equal(h.tokenTamu, null);
  assert.equal(h.qrToken, null);
  assert.equal(h.props.tamu?.qrUrl, null, 'QR tidak tampil di tautan nama');
  assert.match(h.props.aksiRsvp?.kunci || '', /^~v1\./);
  assert.match(h.props.aksiUcapan?.kunci || '', /^~v1\./);
  assert.equal(h.props.tautan.foto('sampul'), `/${SLUG}/foto/sampul`);
  assert.equal(h.props.tautan.musik, null);
  assert.equal(JSON.stringify(h.props).includes(TOKEN), false, 'token asli tidak boleh ikut');
});

test('nama depan hanya dipakai bila unik; nama lengkap selalu jelas', async () => {
  await siapkan();
  await db.query(
    `insert into guests (id, project_id, nama, kuota, token) values (2, 1, 'Budi Hartono', 1, $1)`,
    ['h'.repeat(40)],
  );
  const ambigu = await ambilPublikNama(db, SLUG, 'budi');
  assert.ok(ambigu);
  assert.equal(ambigu.props.tamu, null, 'dua Budi jatuh ke undangan umum');

  const penuh = await ambilPublikNama(db, SLUG, 'budi-santoso');
  assert.equal(penuh?.props.tamu?.nama, 'Budi Santoso');
});

test('?to=nama tidak membuka undangan yang belum terbit', async () => {
  await siapkan({ terbit: false });
  assert.equal(await ambilPublikNama(db, SLUG, 'budi'), null);
});

/* ---------- tautan ---------- */

test('tautanSlug menyusun URL sesuai ada/tidaknya token dan musik', () => {
  const tamu = tautanSlug('rani-dimas', TOKEN, true);
  assert.equal(tamu.slug, 'rani-dimas');
  assert.equal(tamu.musik, `/rani-dimas/to/${TOKEN}/musik`);
  assert.equal(tamu.qr, `/rani-dimas/to/${TOKEN}/qr`);
  assert.equal(tamu.foto('sampul'), `/rani-dimas/to/${TOKEN}/foto/sampul`);

  const umum = tautanSlug('rani-dimas', null, false);
  assert.equal(umum.musik, null);
  assert.equal(umum.qr, null);
  assert.equal(umum.foto('galeri', 2), '/rani-dimas/foto/2');
});

test('templateKode mengikuti kolom project', async () => {
  await siapkan({ template: 'biru' });
  const h = await ambilPublik(db, SLUG, null);
  assert.equal(h?.templateKode, 'biru');
});
