import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { PGlite } from '@electric-sql/pglite';
import type { Db } from '../lib/db.ts';
import { tanganiUpdate, type Update, type BotDeps } from '../lib/bot.ts';

const pg = new PGlite();
const db: Db = { query: async (sql, params = []) => (await pg.query(sql, params as never[])).rows as never };
for (const f of ['0001_init.sql', '0002_qr_dan_batas_rsvp.sql', '0003_bot_updates.sql']) {
  await pg.exec(fs.readFileSync(new URL(`../supabase/migrations/${f}`, import.meta.url), 'utf8'));
}

let terkirim: { url: string; body: { chat_id: number; text: string; reply_markup?: unknown } }[] = [];
const deps: BotDeps = {
  db,
  appUrl: 'https://nusainvite.test',
  botToken: 'token-uji',
  fetchImpl: (async (url: string, opt: { body: string }) => {
    terkirim.push({ url: String(url), body: JSON.parse(opt.body) });
    return { ok: true, json: async () => ({ ok: true }) } as never;
  }) as never,
};

let id = 1;
function pesan(text: string, from = 900, updateId = id++): Update {
  return { update_id: updateId, message: { message_id: updateId, chat: { id: 55 }, from: { id: from, first_name: 'Rani' }, text } };
}

async function siapkan() {
  await pg.exec(`truncate bot_updates, rsvp, checkins, audit, guests, event_sessions, members, projects restart identity cascade`);
  await db.query(`insert into projects (id, owner_tg_id, draft_config, published_config, published_at)
    values (1, 900, '{"nama1":"Rani","nama2":"Dimas"}'::jsonb, '{"nama1":"Rani","nama2":"Dimas"}'::jsonb, now())`);
  await db.query(`insert into event_sessions (id, project_id, nama, mulai) values (1, 1, 'Resepsi', now())`);
  await db.query(`insert into members (project_id, tg_id, nama, peran) values (1, 900, 'Rani', 'pemilik'), (1, 901, 'Rio', 'petugas')`);
  terkirim = [];
  await pg.exec(`select setval(pg_get_serial_sequence('projects','id'), (select coalesce(max(id),1) from projects))`);
  await pg.exec(`select setval(pg_get_serial_sequence('event_sessions','id'), (select coalesce(max(id),1) from event_sessions))`);
  await pg.exec(`select setval(pg_get_serial_sequence('guests','id'), (select coalesce(max(id),1) from guests))`);
}

test('/start dari ID tak terdaftar menyebut ID-nya sendiri', async () => {
  await siapkan();
  const h = await tanganiUpdate(deps, pesan('/start', 12345));
  assert.equal(h.dibalas, true);
  assert.match(terkirim[0].body.text, /12345/);
});

test('/start anggota mengirim tombol Mini App', async () => {
  await siapkan();
  await tanganiUpdate(deps, pesan('/start', 900));
  assert.match(terkirim[0].body.text, /pemilik/);
  const kb = terkirim[0].body.reply_markup as { inline_keyboard: { web_app: { url: string } }[][] };
  assert.equal(kb.inline_keyboard[0][0].web_app.url, 'https://nusainvite.test/app');
});

test('/start tanpa HTTPS mengirim tautan teks, bukan tombol web_app', async () => {
  await siapkan();
  await tanganiUpdate({ ...deps, appUrl: 'http://localhost:3000' }, pesan('/start', 900));
  assert.match(terkirim[0].body.text, /http:\/\/localhost:3000\/app/);
  assert.equal(terkirim[0].body.reply_markup, undefined);
});

test('/rekap mengirim angka dari database', async () => {
  await siapkan();
  const [g] = await db.query<{ id: string }>(
    `insert into guests (project_id, nama, kuota, token, qr_token) values (1, 'Budi', 2, $1, $2) returning id::text`,
    ['a'.repeat(40), 'q'.repeat(40)],
  );
  await db.query(`insert into rsvp (guest_id, session_id, status, jumlah_orang) values ($1, 1, 'hadir', 2)`, [g.id]);
  await tanganiUpdate(deps, pesan('/rekap', 901));
  assert.match(terkirim[0].body.text, /Diundang 1/);
  assert.match(terkirim[0].body.text, /Akan datang 2 orang/);
});

test('/tamu menambah tamu dan mengirim link pribadi', async () => {
  await siapkan();
  await tanganiUpdate(deps, pesan('/tamu Budi Santoso | 2'));
  assert.match(terkirim[0].body.text, /Budi Santoso/);
  assert.match(terkirim[0].body.text, /https:\/\/nusainvite\.test\/u\//);
  const [g] = await db.query<{ nama: string; kuota: number }>(`select nama, kuota from guests`);
  assert.equal(g.nama, 'Budi Santoso');
  assert.equal(g.kuota, 2);
});

test('/buat membuat acara baru dan menjadikan pengirim pemilik', async () => {
  await siapkan();
  await tanganiUpdate(deps, pesan('/buat Rani & Dimas', 4242));
  assert.match(terkirim[0].body.text, /dibuat/);
  const [m] = await db.query<{ peran: string; project_id: string }>(`select peran, project_id::text from members where tg_id = 4242`);
  assert.equal(m.peran, 'pemilik');
  const [p] = await db.query<{ draft_config: { nama1: string } }>(`select draft_config from projects where id = $1`, [m.project_id]);
  assert.equal(p.draft_config.nama1, 'Rani');
});

test('/buat dengan format salah tidak membuat apa pun', async () => {
  await siapkan();
  await tanganiUpdate(deps, pesan('/buat Rani', 4243));
  assert.match(terkirim[0].body.text, /Format/);
  const r = await db.query(`select 1 from projects where owner_tg_id = 4243`);
  assert.equal(r.length, 0);
});

test('/sesi menambah sesi dengan waktu WIB', async () => {
  await siapkan();
  await tanganiUpdate(deps, pesan('/sesi Ngunduh | 2027-02-21 10:00 | Rumah'));
  assert.match(terkirim[0].body.text, /Ngunduh/);
  const [s2] = await db.query<{ mulai: string; lokasi: string }>(
    `select mulai::text, lokasi from event_sessions where nama = 'Ngunduh'`);
  assert.ok(s2, 'sesi tersimpan');
  assert.match(s2.mulai, /2027-02-21 03:00:00\+00/);
});

test('petugas tidak bisa menambah tamu atau menerbitkan', async () => {
  await siapkan();
  await tanganiUpdate(deps, pesan('/tamu Seseorang', 901));
  assert.match(terkirim[0].body.text, /Hanya pemilik/);
  await tanganiUpdate(deps, pesan('/terbit', 901));
  assert.match(terkirim[1].body.text, /Hanya pemilik/);
});

test('update ganda tidak diproses dua kali', async () => {
  await siapkan();
  const u = pesan('/rekap', 900, 77);
  const satu = await tanganiUpdate(deps, u);
  const dua = await tanganiUpdate(deps, u);
  assert.equal(satu.dibalas, true);
  assert.equal(dua.dibalas, false);
  assert.equal(terkirim.length, 1);
});

test('nama tamu berisi tag di-escape', async () => {
  await siapkan();
  await tanganiUpdate(deps, pesan('/tamu Budi <b>x</b> | 1'));
  assert.ok(!/<b>x/.test(terkirim[0].body.text));
  assert.match(terkirim[0].body.text, /&lt;b&gt;/);
});
