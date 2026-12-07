import test from 'node:test';
import assert from 'node:assert/strict';
import { cekKredensial, ambilAdmin, daftarAdmin } from '../lib/auth-admin.ts';
import { hashSandi } from '../lib/sandi.ts';

import { siapkanDb } from './bantu.ts';
const { pg, db } = await siapkanDb();

const SANDI = 'Rahasia12345';

async function siapkan() {
  await pg.exec(`truncate admin_users restart identity cascade`);
  await db.query(
    `insert into admin_users (email, nama, kata_sandi) values ('Admin@Nusainvite.web.id', 'Admin', $1)`,
    [hashSandi(SANDI)],
  );
}

test('email cocok tanpa peduli huruf besar dan spasi', async () => {
  await siapkan();
  const a = await cekKredensial(db, '  admin@nusainvite.WEB.id ', SANDI);
  assert.equal(a?.email, 'Admin@Nusainvite.web.id');
});

test('sandi salah, email kosong, atau sandi kosong ditolak', async () => {
  await siapkan();
  assert.equal(await cekKredensial(db, 'admin@nusainvite.web.id', 'Rahasia12346'), null);
  assert.equal(await cekKredensial(db, '', SANDI), null);
  assert.equal(await cekKredensial(db, 'admin@nusainvite.web.id', ''), null);
  assert.equal(await cekKredensial(db, 'tidak-ada@nusainvite.web.id', SANDI), null);
});

test('admin nonaktif tidak bisa masuk', async () => {
  await siapkan();
  await db.query(`update admin_users set aktif = false`);
  assert.equal(await cekKredensial(db, 'admin@nusainvite.web.id', SANDI), null);
  assert.equal(await ambilAdmin(db, '1'), null);
});

test('masuk berhasil mengisi masuk_terakhir', async () => {
  await siapkan();
  const [awal] = await db.query<{ k: string | null }>(`select masuk_terakhir::text k from admin_users`);
  assert.equal(awal.k, null);
  assert.ok(await cekKredensial(db, 'admin@nusainvite.web.id', SANDI));
  const [akhir] = await db.query<{ k: string | null }>(`select masuk_terakhir::text k from admin_users`);
  assert.ok(akhir.k);
});

test('ambilAdmin mengembalikan admin aktif saja dan daftarAdmin urut email', async () => {
  await siapkan();
  await db.query(
    `insert into admin_users (email, nama, kata_sandi) values ('zaki@nusainvite.web.id', 'Zaki', $1)`,
    [hashSandi(SANDI)],
  );
  const a = await ambilAdmin(db, '1');
  assert.equal(a?.nama, 'Admin');
  assert.equal(await ambilAdmin(db, '999'), null);
  const semua = await daftarAdmin(db);
  assert.equal(semua.length, 2);
  assert.equal(semua[0].email, 'Admin@Nusainvite.web.id');
  assert.equal(semua[1].nama, 'Zaki');
});
