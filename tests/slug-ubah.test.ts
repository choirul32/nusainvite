import test from 'node:test';
import assert from 'node:assert/strict';
import { siapkanDb } from './bantu.ts';
import { ubahSlug, slugDariAlias, segarkanSlug, slugSah } from '../lib/slug.ts';

/* Slug dulu hanya lahir otomatis dan dibekukan setelah terbit, jadi salah ketik tidak
   bisa diperbaiki. Sekarang admin bisa menggantinya kapan saja; slug lama disimpan
   sebagai alias supaya tautan yang sudah terkirim ke tamu tidak mati. */

const { pg, db } = await siapkanDb();

async function siapkan(opsi: { slug?: string | null; terbit?: boolean } = {}) {
  const { slug = 'rani-dimas', terbit = false } = opsi;
  await pg.exec(`truncate audit, event_sessions, projects restart identity cascade`);
  await db.query(
    `insert into projects (id, owner_tg_id, slug, draft_config, published_config, published_at)
     values (1, 900, $1, '{"nama1":"Rani","nama2":"Dimas"}'::jsonb, $2::text::jsonb, $3)`,
    [slug, terbit ? '{"nama1":"Rani","nama2":"Dimas"}' : null, terbit ? new Date().toISOString() : null],
  );
}

const slugSekarang = async () =>
  (await db.query<{ slug: string; slug_manual: boolean }>(`select slug, slug_manual from projects where id = 1`))[0];

test('slug boleh diganti sebelum terbit, dan alamat lama jadi alias', async () => {
  await siapkan();
  const h = await ubahSlug(db, 1, 'rani-dimas-2027');
  assert.equal(h.ok, true);
  assert.deepEqual(await slugSekarang(), { slug: 'rani-dimas-2027', slug_manual: true });
  assert.equal(await slugDariAlias(db, 'rani-dimas'), 'rani-dimas-2027');
});

test('slug boleh diganti SETELAH terbit — inilah yang dulu mustahil', async () => {
  await siapkan({ terbit: true });
  const h = await ubahSlug(db, 1, 'rani-dimas-baru');
  assert.equal(h.ok, true);
  assert.equal((await slugSekarang()).slug, 'rani-dimas-baru');
  assert.equal(await slugDariAlias(db, 'rani-dimas'), 'rani-dimas-baru', 'tautan lama tetap hidup');
});

test('huruf besar, spasi, dan tanda baca dirapikan sebelum disimpan', async () => {
  await siapkan();
  const h = await ubahSlug(db, 1, '  Rani & Dimas 2027 ');
  assert.equal(h.ok, true);
  assert.equal((await slugSekarang()).slug, 'rani-dimas-2027');
});

test('slug terlalu pendek atau kata terpakai ditolak dengan alasan', async () => {
  await siapkan();
  const pendek = await ubahSlug(db, 1, 'ab');
  assert.equal(pendek.ok, false);
  if (!pendek.ok) assert.match(pendek.alasan, /3.{1,3}40/);

  const terpakai = await ubahSlug(db, 1, 'dasbor');
  assert.equal(terpakai.ok, false);
  if (!terpakai.ok) assert.match(terpakai.alasan, /halaman aplikasi/);

  assert.equal((await slugSekarang()).slug, 'rani-dimas', 'tidak ada yang berubah saat ditolak');
});

test('slug milik undangan lain tidak bisa direbut', async () => {
  await siapkan();
  await db.query(`insert into projects (id, owner_tg_id, slug) values (2, 901, 'budi-ani')`);
  const h = await ubahSlug(db, 1, 'budi-ani');
  assert.equal(h.ok, false);
  if (!h.ok) assert.match(h.alasan, /sudah dipakai undangan lain/);
  assert.equal((await slugSekarang()).slug, 'rani-dimas');
});

test('alias milik undangan lain juga tidak bisa direbut', async () => {
  await siapkan();
  await db.query(`insert into projects (id, owner_tg_id, slug) values (2, 901, 'budi-ani')`);
  await ubahSlug(db, 2, 'budi-ani-baru');
  assert.equal(await slugDariAlias(db, 'budi-ani'), 'budi-ani-baru');

  const rebut = await ubahSlug(db, 1, 'budi-ani');
  assert.equal(rebut.ok, false, 'alamat yang pernah beredar tetap milik pemiliknya');
});

test('rantai perubahan mengarah ke slug terkini tanpa memperbarui baris lama', async () => {
  await siapkan();
  await ubahSlug(db, 1, 'alamat-kedua');
  await ubahSlug(db, 1, 'alamat-ketiga');
  assert.equal(await slugDariAlias(db, 'rani-dimas'), 'alamat-ketiga');
  assert.equal(await slugDariAlias(db, 'alamat-kedua'), 'alamat-ketiga');
  assert.equal(await slugDariAlias(db, 'alamat-ketiga'), null, 'slug aktif bukan alias');
});

test('kembali ke alamat lama melepas aliasnya, bukan menggandakan', async () => {
  await siapkan();
  await ubahSlug(db, 1, 'alamat-baru');
  const balik = await ubahSlug(db, 1, 'rani-dimas');
  assert.equal(balik.ok, true);
  assert.equal((await slugSekarang()).slug, 'rani-dimas');
  assert.equal(await slugDariAlias(db, 'rani-dimas'), null);
  assert.equal(await slugDariAlias(db, 'alamat-baru'), 'rani-dimas');
});

test('menyimpan slug yang sama tidak menulis apa-apa', async () => {
  await siapkan();
  const h = await ubahSlug(db, 1, 'rani-dimas');
  assert.deepEqual(h, { ok: true, slug: 'rani-dimas', lama: null, dialihkan: false });
  const alias = await db.query(`select 1 from slug_alias`);
  assert.equal(alias.length, 0);
});

test('slug manual tidak ditimpa saat nama pasangan disimpan lagi', async () => {
  await siapkan();
  await ubahSlug(db, 1, 'alamat-pilihan-sendiri');
  /* segarkanSlug mengikuti nama HANYA bila slug belum disetel manual. */
  assert.equal(await segarkanSlug(db, 1), 'alamat-pilihan-sendiri');
  assert.equal((await slugSekarang()).slug, 'alamat-pilihan-sendiri');
});

test('perubahan slug tercatat di audit', async () => {
  await siapkan();
  await ubahSlug(db, 1, 'alamat-baru');
  const [a] = await db.query<{ aksi: string; detail: string }>(
    `select aksi, detail::text from audit where aksi = 'slug.ubah'`,
  );
  assert.equal(a.aksi, 'slug.ubah');
  assert.match(a.detail, /rani-dimas/);
  assert.match(a.detail, /alamat-baru/);
});

test('slugSah menolak bentuk berbahaya', async () => {
  for (const buruk of ['../etc/passwd', 'Rani', 'a', 'a'.repeat(41), '-awal', 'spasi ada']) {
    assert.equal(slugSah(buruk), false, buruk);
  }
  assert.equal(slugSah('rani-dimas'), true);
  assert.equal(slugSah('rani2'), true);
});
