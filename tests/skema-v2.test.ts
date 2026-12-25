import test from 'node:test';
import assert from 'node:assert/strict';

/* Migrasi 0011/0012 memasang fondasi dashboard v2: akun admin, slug publik,
   nomor meja, masa aktif, buku ucapan, dan catatan revisi. */

import { siapkanDb } from './bantu.ts';
const { pg, db } = await siapkanDb();

async function siapkan() {
  await pg.exec(`truncate ucapan, revisi, rsvp, checkins, audit, guests, event_sessions, members, orders, projects restart identity cascade`);
  await db.query(`insert into projects (id, owner_tg_id) values (1, 900)`);
  await pg.exec(`select setval(pg_get_serial_sequence('projects','id'), (select coalesce(max(id),1) from projects))`);
}

test('skema v2 memasang kolom projects dan tabel baru', async () => {
  const kolom = await db.query<{ column_name: string }>(
    `select column_name from information_schema.columns where table_name = 'projects'`,
  );
  const nama = kolom.map((k) => k.column_name);
  for (const k of ['slug', 'template_kode', 'expires_at', 'diarsip_pada', 'setuju_oleh']) {
    assert.ok(nama.includes(k), `projects.${k} belum ada`);
  }

  const tabel = await db.query<{ table_name: string }>(
    `select table_name from information_schema.tables where table_schema = 'public'`,
  );
  const t = tabel.map((x) => x.table_name);
  for (const x of ['admin_users', 'ucapan', 'revisi']) assert.ok(t.includes(x), `${x} belum ada`);
});

test('guests dapat nomor meja dan penanda ucapan', async () => {
  await siapkan();
  await db.query(
    `insert into guests (project_id, nama, kategori, kuota, token, nomor_meja) values (1, 'Budi', 'Keluarga', 2, $1, 'Meja 7')`,
    ['a'.repeat(40)],
  );
  const [g] = await db.query<{ nomor_meja: string; ucapan_hidden: boolean }>(
    `select nomor_meja, ucapan_hidden from guests where project_id = 1`,
  );
  assert.equal(g.nomor_meja, 'Meja 7');
  assert.equal(g.ucapan_hidden, false);
});

test('katalog template menambah urutan + demo_slug; baris baru masuk lewat 0013', async () => {
  const kolom = await db.query<{ column_name: string }>(
    `select column_name from information_schema.columns where table_name = 'templates'`,
  );
  const nama = kolom.map((k) => k.column_name);
  for (const k of ['urutan', 'demo_slug']) assert.ok(nama.includes(k), `templates.${k} belum ada`);

  /* 0011 tidak menambah baris (komponennya belum ada saat itu). Baris biru/bunga masuk
     di 0013; 0020 memensiunkan biru karena desainnya sekarang dipakai boarding-pass. */
  const rows = await db.query<{ kode: string; urutan: number }>(
    `select kode, urutan from templates where aktif order by urutan, id`,
  );
  assert.deepEqual(rows.map((r) => r.kode), ['boarding-pass', 'bunga', 'jawa', 'tiket-konser', 'surat-cinta', 'cat-air', 'popup-jawa', 'pagelaran-wayang', 'peta-petualangan', 'rapor-cinta', 'diorama-kertas', 'taman-sari', 'poster-tur', 'galeri-seni', 'sampul-majalah', 'lampung-pepadun', 'payung-geulis', 'taman-jepun', 'suntiang', 'palang-pintu', 'layar-pinisi', 'rumah-mawar', 'telaga-teratai', 'ladang-matahari', 'rimba-anggrek', 'taman-wijayakusuma', 'pasar-malam', 'gerbang-cahaya', 'kain-sutra', 'kebun-senja', 'malam-perdana', 'rasi-kita', 'tinta-pualam', 'retak-emas', 'taman-kubis', 'menara-emas', 'ukir-jati', 'dinding-bunga', 'batik-buketan', 'herbarium', 'lukisan-lama', 'permadani-bunga', 'koran-pagi', 'obrolan-hp', 'kaset-kita', 'empat-musim', 'terminal-cinta', 'kampung-piksel', 'tirai-manik', 'neon-hujan', 'taman-pasir', 'gelombang-janji', 'kota-isometrik', 'kartu-pos', 'laut-dalam', 'layang-layang', 'lipat-origami', 'bunga-garis', 'huruf-besar', 'ubin-kinetik', 'aurora-utara', 'komik-cinta']);
  assert.equal(Number(rows[0].urutan), 0);
});

test('slug unik bila diisi, boleh null berulang', async () => {
  await siapkan();
  await db.query(`insert into projects (owner_tg_id, slug) values (2, 'rani-dimas')`);
  await assert.rejects(() => db.query(`insert into projects (owner_tg_id, slug) values (3, 'rani-dimas')`));
  await db.query(`insert into projects (owner_tg_id, slug) values (4, null)`);
  await db.query(`insert into projects (owner_tg_id, slug) values (5, null)`);
  const [n] = await db.query<{ n: string }>(`select count(*)::text n from projects where slug is null`);
  assert.equal(n.n, '3', 'id 1, 4, dan 5 tanpa slug');
});

test('ucapan menolak pesan atau nama kosong, menerima hidden', async () => {
  await siapkan();
  await assert.rejects(() => db.query(`insert into ucapan (project_id, nama, pesan) values (1, 'Budi', '   ')`));
  await assert.rejects(() => db.query(`insert into ucapan (project_id, nama, pesan) values (1, '  ', 'Selamat')`));
  await assert.rejects(() => db.query(`insert into ucapan (project_id, nama, pesan) values (1, 'Budi', '')`));
  await db.query(`insert into ucapan (project_id, nama, pesan, hidden) values (1, 'Budi', 'Selamat!', true)`);
  const [u] = await db.query<{ hidden: boolean; pesan: string }>(`select hidden, pesan from ucapan where project_id = 1`);
  assert.equal(u.hidden, true);
  assert.equal(u.pesan, 'Selamat!');
});

test('ucapan ikut terhapus bila undangan dihapus', async () => {
  await siapkan();
  await db.query(`insert into ucapan (project_id, nama, pesan) values (1, 'Budi', 'Selamat')`);
  await db.query(`delete from projects where id = 1`);
  const [n] = await db.query<{ n: string }>(`select count(*)::text n from ucapan`);
  assert.equal(n.n, '0');
});

test('revisi hanya menerima bagian yang dikenal dan status sah', async () => {
  await siapkan();
  await assert.rejects(() => db.query(
    `insert into revisi (project_id, bagian, catatan) values (1, 'warna', 'ganti')`,
  ));
  await assert.rejects(() => db.query(
    `insert into revisi (project_id, bagian, catatan, status) values (1, 'galeri', 'tambah', 'selesai-sebagian')`,
  ));
  await assert.rejects(() => db.query(
    `insert into revisi (project_id, bagian, catatan) values (1, 'galeri', '  ')`,
  ));
  await db.query(`insert into revisi (project_id, bagian, catatan) values (1, 'galeri', 'tambah 2 foto')`);
  const [r] = await db.query<{ bagian: string; status: string }>(`select bagian, status from revisi where project_id = 1`);
  assert.equal(r.bagian, 'galeri');
  assert.equal(r.status, 'terbuka');
});

test('admin_users menyimpan sandi ter-hash dan email unik', async () => {
  await db.query(`insert into admin_users (email, nama, kata_sandi) values ('admin@nusainvite.web.id', 'Admin', 'scrypt$x')`);
  await assert.rejects(() => db.query(
    `insert into admin_users (email, nama, kata_sandi) values ('admin@nusainvite.web.id', 'Admin 2', 'scrypt$y')`,
  ));
  const [a] = await db.query<{ aktif: boolean }>(`select aktif from admin_users where email = 'admin@nusainvite.web.id'`);
  assert.equal(a.aktif, true);
});
