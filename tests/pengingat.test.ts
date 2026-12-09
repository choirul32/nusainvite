import test from 'node:test';
import assert from 'node:assert/strict';
import { tamuBelumJawab, statusPengingat, catatPengingat, teksPengingat, JEDA_PENGINGAT_HARI } from '../lib/pengingat.ts';

import { siapkanDb } from './bantu.ts';
const { pg, db } = await siapkanDb();

const TOKEN = (c: string) => c.repeat(40);

async function siapkan() {
  await pg.exec(`truncate audit, rsvp, checkins, guests, event_sessions, members, projects restart identity cascade`);
  await db.query(`insert into projects (id, owner_tg_id, published_config, published_at) values (1, 900, '{"nama1":"Rani","nama2":"Dimas"}'::jsonb, now())`);
  await db.query(`insert into event_sessions (id, project_id, nama, mulai) values (1, 1, 'Resepsi', now())`);
  await db.query(
    `insert into guests (project_id, nama, kuota, token, qr_token) values
     (1, 'Ani', 2, $1, $4), (1, 'Bayu', 1, $2, $5), (1, 'Citra', 2, $3, $6)`,
    [TOKEN('a'), TOKEN('b'), TOKEN('c'), TOKEN('d'), TOKEN('e'), TOKEN('f')],
  );
  await db.query(`insert into rsvp (guest_id, session_id, status, jumlah_orang) values (1, 1, 'hadir', 2)`);
}

test('hanya tamu tanpa RSVP yang masuk daftar pengingat', async () => {
  await siapkan();
  const daftar = await tamuBelumJawab(db, 1, 'https://nusainvite.test');
  assert.deepEqual(daftar.map((d) => d.nama), ['Bayu', 'Citra']);
  assert.match(daftar[0].link, /^https:\/\/nusainvite\.test\/u\//);
});

test('pengingat dibatasi sekali per 3 hari', async () => {
  await siapkan();
  const awal = new Date('2026-12-02T10:00:00Z');
  assert.equal((await statusPengingat(db, 1, awal)).boleh, true);

  await catatPengingat(db, 1, 2);
  const setelah = await statusPengingat(db, 1, new Date());
  assert.equal(setelah.boleh, false);
  assert.ok(setelah.bolehPada);

  const nanti = new Date(Date.now() + (JEDA_PENGINGAT_HARI + 1) * 86400000);
  assert.equal((await statusPengingat(db, 1, nanti)).boleh, true);
});

test('project berslug memakai tautan nama yang mudah diketik', async () => {
  await siapkan();
  await db.query(`update projects set slug = 'rani-dimas' where id = 1`);
  const daftar = await tamuBelumJawab(db, 1, 'https://nusainvite.test');
  assert.equal(daftar[0].link, 'https://nusainvite.test/rani-dimas?to=bayu');
});

test('teks pengingat memuat nama, tautan, dan nama acara', async () => {
  const teks = teksPengingat('Rani & Dimas', [{ nama: 'Bayu', link: 'https://x/u/b' }]);
  assert.match(teks, /Rani & Dimas/);
  assert.match(teks, /1\. Bayu — https:\/\/x\/u\/b/);
  assert.equal(teksPengingat('Rani & Dimas', []), '');
});
