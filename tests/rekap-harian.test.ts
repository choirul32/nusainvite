import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { PGlite } from '@electric-sql/pglite';
import type { Db } from '../lib/db.ts';
import { jamWIB, hariWIB, proyekPerluRekap, kirimRekapHarian, teksRekapHarian, JAM_KIRIM_WIB } from '../lib/rekap-harian.ts';

const pg = new PGlite();
const db: Db = { query: async (sql, params = []) => (await pg.query(sql, params as never[])).rows as never };
for (const f of fs.readdirSync(new URL('../supabase/migrations/', import.meta.url)).filter((x) => x.endsWith('.sql')).sort()) {
  await pg.exec(fs.readFileSync(new URL(`../supabase/migrations/${f}`, import.meta.url), 'utf8'));
}

async function siapkan() {
  await pg.exec(`truncate audit, login_codes, rsvp, checkins, guests, event_sessions, members, projects restart identity cascade`);
  await db.query(`insert into projects (id, owner_tg_id, published_config, published_at) values (1, 900, '{"nama1":"Rani","nama2":"Dimas"}'::jsonb, now())`);
  await db.query(`insert into event_sessions (id, project_id, nama, mulai) values (1, 1, 'Resepsi', now())`);
  await db.query(`insert into guests (project_id, nama, kuota, token, qr_token) values (1, 'Ani', 2, $1, $2)`, ['a'.repeat(40), 'b'.repeat(40)]);
  await db.query(`insert into rsvp (guest_id, session_id, status, jumlah_orang) values (1, 1, 'hadir', 2)`);
}

test('zona WIB dihitung benar', () => {
  const pagi = new Date('2026-12-02T01:00:00Z'); // 08.00 WIB
  assert.equal(jamWIB(pagi), JAM_KIRIM_WIB);
  assert.equal(hariWIB(pagi), '2026-12-02');
  assert.equal(hariWIB(new Date('2026-12-02T18:30:00Z')), '2026-12-03', 'lewat tengah malam WIB = hari berikutnya');
});

test('rekap tidak dikirim sebelum pukul 08.00 WIB', async () => {
  await siapkan();
  const subuh = new Date('2026-12-02T00:30:00Z'); // 07.30 WIB
  assert.deepEqual(await proyekPerluRekap(db, subuh), []);
});

test('rekap dikirim sekali sehari lalu berhenti', async () => {
  await siapkan();
  const siang = new Date('2026-12-02T03:00:00Z'); // 10.00 WIB
  const target = await proyekPerluRekap(db, siang);
  assert.equal(target.length, 1);
  assert.equal(target[0].ownerTgId, 900);

  const terkirim: { chat_id: number; text: string }[] = [];
  const fetchImpl = (async (_url: string, opt: { body: string }) => {
    terkirim.push(JSON.parse(opt.body));
    return { ok: true, json: async () => ({ ok: true }) } as never;
  }) as never;

  const h1 = await kirimRekapHarian({ db, botToken: 'token-uji', sekarang: siang, fetchImpl });
  assert.equal(h1.terkirim, 1);
  assert.equal(terkirim[0].chat_id, 900);
  assert.match(terkirim[0].text, /Rekap harian/);
  assert.match(terkirim[0].text, /Diundang 1/);

  const h2 = await kirimRekapHarian({ db, botToken: 'token-uji', sekarang: siang, fetchImpl });
  assert.equal(h2.terkirim, 0, 'tidak dikirim dua kali pada hari yang sama');

  const besok = new Date('2026-12-03T03:00:00Z');
  const h3 = await kirimRekapHarian({ db, botToken: 'token-uji', sekarang: besok, fetchImpl });
  assert.equal(h3.terkirim, 1, 'hari berikutnya dikirim lagi');
});

test('acara yang mematikan rekap harian dilewati', async () => {
  await siapkan();
  await db.query(`update projects set notif = '{"rekap":false}'::jsonb where id = 1`);
  const siang = new Date('2026-12-02T03:00:00Z');
  assert.deepEqual(await proyekPerluRekap(db, siang), []);
});

test('teks rekap berisi angka dan sesi', () => {
  const teks = teksRekapHarian('Rani & Dimas', {
    diundang: 10, dibuka: 8, hadir: 6, tidak: 1, belum: 3, orangHadir: 12, sudahCheckin: 4,
    sesi: [{ id: '1', nama: 'Resepsi', hadir: 6, orang: 12, checkin: 4 }],
  });
  assert.match(teks, /Diundang 10/);
  assert.match(teks, /Resepsi: 6 tamu, 12 orang, 4 check-in/);
});
