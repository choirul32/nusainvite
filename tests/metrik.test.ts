import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { PGlite } from '@electric-sql/pglite';
import type { Db } from '../lib/db.ts';
import { catatMetrik, catatMetrikTamu, ringkasMetrik } from '../lib/metrik.ts';

const pg = new PGlite();
const db: Db = { query: async (sql, params = []) => (await pg.query(sql, params as never[])).rows as never };
for (const f of fs.readdirSync(new URL('../supabase/migrations/', import.meta.url)).filter((x) => x.endsWith('.sql')).sort()) {
  await pg.exec(fs.readFileSync(new URL(`../supabase/migrations/${f}`, import.meta.url), 'utf8'));
}

async function siapkan() {
  await pg.exec(`truncate metrik, checkins, rsvp, guests, event_sessions, projects restart identity cascade`);
  await db.query(`insert into projects (id, owner_tg_id, published_config, published_at) values (1, 900, '{"nama1":"Rani"}'::jsonb, now())`);
  await db.query(`insert into event_sessions (id, project_id, nama, mulai) values (1, 1, 'Resepsi', now())`);
  await db.query(`insert into guests (id, project_id, nama, kuota, token, qr_token) values (1, 1, 'Budi', 2, $1, $2)`, ['a'.repeat(40), 'b'.repeat(40)]);
}

test('metrik tercatat dan diringkas per acara', async () => {
  await siapkan();
  await catatMetrik(db, { projectId: 1, nama: 'buka_undangan', guestId: 1 });
  await catatMetrik(db, { projectId: 1, nama: 'buka_undangan', guestId: 1 });
  await catatMetrikTamu(db, { guestId: 1, nama: 'rsvp_hadir', sessionId: 1 });
  await catatMetrik(db, { projectId: 1, nama: 'check_in', guestId: 1, sessionId: 1 });

  const r = await ringkasMetrik(db, 1, 7);
  assert.equal(r.bukaUndangan, 2);
  assert.equal(r.rsvpHadir, 1);
  assert.equal(r.checkIn, 1);
  assert.equal(r.hari, 7);
});

test('metrik acara lain tidak ikut terhitung', async () => {
  await siapkan();
  await db.query(`insert into projects (id, owner_tg_id, published_config, published_at) values (2, 901, '{}'::jsonb, now())`);
  await catatMetrik(db, { projectId: 1, nama: 'buka_undangan' });
  await catatMetrik(db, { projectId: 2, nama: 'buka_undangan' });
  assert.equal((await ringkasMetrik(db, 1)).bukaUndangan, 1);
  assert.equal((await ringkasMetrik(db, 2)).bukaUndangan, 1);
});

test('pencatatan tidak melempar error bila tabel belum ada', async () => {
  await pg.exec('drop table if exists metrik');
  await assert.doesNotReject(() => catatMetrik(db, { projectId: 1, nama: 'buka_undangan' }));
  await assert.doesNotReject(() => catatMetrikTamu(db, { guestId: 1, nama: 'rsvp_hadir' }));
});
