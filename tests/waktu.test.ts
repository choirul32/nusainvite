import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { PGlite } from '@electric-sql/pglite';
import type { Db } from '../lib/db.ts';
import { waktuWibKeIso, isoKeInputWib } from '../lib/waktu.ts';
import { ambilAcara, tambahSesi, ubahSesi, simpanDraft } from '../lib/acara.ts';

test('waktu tanpa zona dianggap WIB; yang sudah bertanda zona dibiarkan', () => {
  assert.equal(waktuWibKeIso('2027-02-20T09:00'), '2027-02-20T09:00:00+07:00');
  assert.equal(waktuWibKeIso('2027-02-20 09:00:30'), '2027-02-20T09:00:30+07:00');
  assert.equal(waktuWibKeIso('2027-02-20T02:00:00Z'), '2027-02-20T02:00:00Z');
  assert.equal(waktuWibKeIso('2027-02-20T09:00:00+07:00'), '2027-02-20T09:00:00+07:00');
});

test('nilai awal datetime-local ditampilkan dalam WIB, dari format timestamptz atau ISO', () => {
  assert.equal(isoKeInputWib('2027-02-20T02:00:00Z'), '2027-02-20T09:00');
  assert.equal(isoKeInputWib('2027-02-20 02:00:00+00'), '2027-02-20T09:00');
  assert.equal(isoKeInputWib('2027-02-20T20:00:00Z'), '2027-02-21T03:00', 'lewat tengah malam WIB');
  assert.equal(isoKeInputWib(''), '');
  assert.equal(isoKeInputWib('bukan tanggal'), '');
});

test('sesi dari form dashboard tersimpan sebagai WIB, bukan UTC', async () => {
  const pg = new PGlite();
  const db: Db = { query: async (sql, params = []) => (await pg.query(sql, params as never[])).rows as never };
  for (const f of fs.readdirSync(new URL('../supabase/migrations/', import.meta.url)).filter((x) => x.endsWith('.sql')).sort()) {
    await pg.exec(fs.readFileSync(new URL(`../supabase/migrations/${f}`, import.meta.url), 'utf8'));
  }
  await db.query(`insert into projects (id, owner_tg_id, draft_config, published_config) values (1, 900, '{"nama1":"A","nama2":"B"}'::jsonb, '{}'::jsonb)`);

  assert.deepEqual(await tambahSesi(db, 1, { nama: 'Akad', mulai: '2027-02-20T09:00' }), { ok: true });
  let a = await ambilAcara(db, 1);
  assert.equal(new Date(a!.sesi[0].mulai.replace(' ', 'T').replace(/([+-]\d{2})$/, '$1:00')).toISOString(), '2027-02-20T02:00:00.000Z');
  assert.equal(isoKeInputWib(a!.sesi[0].mulai), '2027-02-20T09:00', 'bolak-balik form tidak menggeser jam');

  assert.deepEqual(await ubahSesi(db, 1, { id: a!.sesi[0].id, nama: 'Akad', mulai: isoKeInputWib(a!.sesi[0].mulai) }), { ok: true });
  a = await ambilAcara(db, 1);
  assert.equal(isoKeInputWib(a!.sesi[0].mulai), '2027-02-20T09:00', 'simpan tanpa mengubah tidak menggeser jam');

  await simpanDraft(db, 1, { nama1: 'A', nama2: 'B', batasRsvp: '2027-02-13T23:59' });
  a = await ambilAcara(db, 1);
  assert.equal(a!.draft.batas_rsvp, '2027-02-13T23:59:00+07:00');
});
