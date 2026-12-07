import test from 'node:test';
import assert from 'node:assert/strict';
import { siapkanDb } from './bantu.ts';
import { arsipkanAcaraBasi } from '../lib/arsip.ts';
import { tgAdmin } from '../lib/admin.ts';

const { pg, db } = await siapkanDb();

async function siapkan() {
  await pg.exec(`truncate audit, orders, event_sessions, projects, admin_users restart identity cascade`);
}

test('acara dengan sesi >12 bulan diarsipkan; yang masih dekat tidak', async () => {
  await siapkan();
  await db.query(`insert into projects (id, owner_tg_id) values (1, 900), (2, 901)`);
  await db.query(`insert into event_sessions (project_id, nama, mulai) values
    (1, 'Lama', now() - interval '13 months'), (2, 'Baru', now() + interval '1 month')`);

  const kering = await arsipkanAcaraBasi(db, { kering: true });
  assert.deepEqual(kering.ids, [1]);

  const h = await arsipkanAcaraBasi(db);
  assert.equal(h.jumlah, 1);
  const rows = await db.query<{ id: string; diarsip_pada: string | null }>(`select id::text, diarsip_pada::text from projects order by id`);
  assert.ok(rows[0].diarsip_pada, 'acara lama diarsipkan');
  assert.equal(rows[1].diarsip_pada, null);
});

test('acara lama dengan pesanan lunas <24 bulan tidak diarsipkan', async () => {
  await siapkan();
  await db.query(`insert into projects (id, owner_tg_id) values (1, 900)`);
  await db.query(`insert into event_sessions (project_id, nama, mulai) values (1, 'Lama', now() - interval '13 months')`);
  await db.query(`insert into orders (project_id, kode, harga, status, dibuat_pada) values (1, 'NI-AAAAA', 49000, 'lunas', now() - interval '2 months')`);
  assert.equal((await arsipkanAcaraBasi(db, { kering: true })).ids.length, 0);
});

test('tgAdmin menggabungkan admin env dan admin_users.tg_id tanpa duplikat', async () => {
  await siapkan();
  const lama = process.env.ADMIN_TG_ID;
  process.env.ADMIN_TG_ID = '900';
  try {
    await db.query(`insert into admin_users (email, nama, kata_sandi, tg_id) values
      ('a@x.test', 'A', 'x', 900), ('b@x.test', 'B', 'x', 901), ('c@x.test', 'C', 'x', null)`);
    assert.deepEqual(await tgAdmin(db), [900, 901]);
  } finally {
    if (lama === undefined) delete process.env.ADMIN_TG_ID; else process.env.ADMIN_TG_ID = lama;
  }
});
