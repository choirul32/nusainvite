import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { PGlite } from '@electric-sql/pglite';
import type { Db } from '../lib/db.ts';
import { terbitkan, simpanDraft, tambahSesi } from '../lib/acara.ts';
import {
  hashDraft, pastikanTokenPratinjau, acaraDariTokenPratinjau, statusPersetujuan, bolehTerbit,
  setujui, mintaRevisi, kirimPratinjau,
} from '../lib/persetujuan.ts';
import { tanganiUpdate, type Update, type BotDeps } from '../lib/bot.ts';

const pg = new PGlite();
const db: Db = { query: async (sql, params = []) => (await pg.query(sql, params as never[])).rows as never };
for (const f of fs.readdirSync(new URL('../supabase/migrations/', import.meta.url)).filter((x) => x.endsWith('.sql')).sort()) {
  await pg.exec(fs.readFileSync(new URL(`../supabase/migrations/${f}`, import.meta.url), 'utf8'));
}

const KLIEN = 900;
const ADMIN = 777;
let terkirim: { chat: number; text: string; markup?: { inline_keyboard: { callback_data?: string; url?: string }[][] } }[] = [];
const fetchImpl = (async (_u: string, opt: { body: string }) => {
  const b = JSON.parse(opt.body);
  if (b.chat_id) terkirim.push({ chat: b.chat_id, text: b.text, markup: b.reply_markup });
  return { ok: true, status: 200, json: async () => ({ ok: true, result: { message_id: 1 } }) } as never;
}) as never;
const deps: BotDeps = { db, appUrl: 'https://nusainvite.test', botToken: 'tkn', adminTgId: ADMIN, fetchImpl };

async function siapkan() {
  await pg.exec(`truncate bot_updates, audit, guests, event_sessions, members, orders, projects restart identity cascade`);
  await db.query(`insert into projects (id, owner_tg_id, draft_config) values (1, 900, '{"nama1":"Rani","nama2":"Dimas","tema":"biru"}'::jsonb)`);
  await db.query(`insert into event_sessions (project_id, nama, mulai, lokasi) values (1, 'Akad', '2027-01-01T03:00:00Z', 'Masjid')`);
  await db.query(`insert into members (project_id, tg_id, nama, peran) values (1, ${KLIEN}, 'Rani', 'klien'), (1, 901, 'Rio', 'petugas')`);
  terkirim = [];
}

const kirimDan = async () => {
  const h = await kirimPratinjau({ db, botToken: 'tkn', appUrl: 'https://nusainvite.test', fetchImpl }, 1);
  assert.equal(h.ok, true);
  const m = terkirim[terkirim.length - 1];
  const cb = m.markup!.inline_keyboard.flat().find((x) => x.callback_data?.startsWith('setuju:'))!.callback_data!;
  return { pesan: m, setuju: cb, hash16: cb.split(':')[2] };
};

let uid = 1000;
const tekan = (data: string, from: number): Update => ({
  update_id: uid++,
  callback_query: { id: `cb${uid}`, data, from: { id: from, first_name: 'X' }, message: { message_id: 5, chat: { id: from } } },
});

test('hash berubah saat draft atau sesi berubah, stabil bila tidak', async () => {
  await siapkan();
  const h0 = await hashDraft(db, 1);
  assert.equal(await hashDraft(db, 1), h0);
  await simpanDraft(db, 1, { nama1: 'Rani A.', nama2: 'Dimas' });
  const h1 = await hashDraft(db, 1);
  assert.notEqual(h1, h0);
  await tambahSesi(db, 1, { nama: 'Resepsi', mulai: '2027-01-01 18:00' });
  assert.notEqual(await hashDraft(db, 1), h1);
});

test('terbit ditolak sebelum setuju; setuju lalu terbit berhasil', async () => {
  await siapkan();
  const h = await terbitkan(db, 1);
  assert.equal(h.ok, false);
  assert.match((h as { alasan: string }).alasan, /belum menyetujui/);
  assert.equal(await statusPersetujuan(db, 1), 'belum');

  const k = await kirimDan();
  assert.equal(await statusPersetujuan(db, 1), 'menunggu');
  assert.equal((await setujui(db, { projectId: 1, tgId: KLIEN, hashAwal: k.hash16 })).ok, true);
  assert.equal(await statusPersetujuan(db, 1), 'disetujui');
  assert.equal(await bolehTerbit(db, 1), true);
  assert.deepEqual(await terbitkan(db, 1), { ok: true });
});

test('setuju lalu draft diubah: terbit ditolak lagi dan status berubah', async () => {
  await siapkan();
  const k = await kirimDan();
  await setujui(db, { projectId: 1, tgId: KLIEN, hashAwal: k.hash16 });
  await simpanDraft(db, 1, { nama1: 'Rani B.', nama2: 'Dimas' });
  assert.equal(await bolehTerbit(db, 1), false);
  assert.equal(await statusPersetujuan(db, 1), 'berubah');
  assert.equal((await terbitkan(db, 1)).ok, false);
});

test('draft berubah setelah dikirim: setuju ditolak', async () => {
  await siapkan();
  const k = await kirimDan();
  await simpanDraft(db, 1, { nama1: 'Rani C.', nama2: 'Dimas' });
  const h = await setujui(db, { projectId: 1, tgId: KLIEN, hashAwal: k.hash16 });
  assert.equal(h.ok, false);
  assert.match((h as { alasan: string }).alasan, /sudah berubah/);
});

test('setuju dengan hash lama ditolak setelah pratinjau dikirim ulang', async () => {
  await siapkan();
  const lama = await kirimDan();
  await simpanDraft(db, 1, { nama1: 'Rani D.', nama2: 'Dimas' });
  await kirimDan();
  const h = await setujui(db, { projectId: 1, tgId: KLIEN, hashAwal: lama.hash16 });
  assert.equal(h.ok, false);
  assert.equal(await bolehTerbit(db, 1), false);
});

test('setuju dan revisi dari yang bukan klien ditolak', async () => {
  await siapkan();
  const k = await kirimDan();
  assert.equal((await setujui(db, { projectId: 1, tgId: 901, hashAwal: k.hash16 })).ok, false);
  assert.equal((await setujui(db, { projectId: 1, tgId: 4242, hashAwal: k.hash16 })).ok, false);
  assert.equal((await mintaRevisi(db, { projectId: 1, tgId: 901 })).ok, false);
  assert.equal(await bolehTerbit(db, 1), false);
});

test('revisi mengubah status dan mencabut persetujuan', async () => {
  await siapkan();
  const k = await kirimDan();
  await setujui(db, { projectId: 1, tgId: KLIEN, hashAwal: k.hash16 });
  assert.equal((await mintaRevisi(db, { projectId: 1, tgId: KLIEN })).ok, true);
  assert.equal(await statusPersetujuan(db, 1), 'revisi');
  assert.equal(await bolehTerbit(db, 1), false);
});

test('token pratinjau: stabil, benar -> acara, salah -> null', async () => {
  await siapkan();
  const t = await pastikanTokenPratinjau(db, 1);
  assert.match(t, /^[A-Za-z0-9_-]{43}$/);
  assert.equal(await pastikanTokenPratinjau(db, 1), t);
  assert.equal((await acaraDariTokenPratinjau(db, t))?.projectId, 1);
  assert.equal(await acaraDariTokenPratinjau(db, 'x'.repeat(43)), null);
  assert.equal(await acaraDariTokenPratinjau(db, 'pendek'), null);
  assert.equal(await acaraDariTokenPratinjau(db, t + '!'), null);
});

test('kirimPratinjau mengirim tautan dan tombol ke klien', async () => {
  await siapkan();
  const k = await kirimDan();
  assert.equal(k.pesan.chat, KLIEN);
  const t = await pastikanTokenPratinjau(db, 1);
  assert.ok(k.pesan.text.includes(`https://nusainvite.test/p/${t}`));
  const tombol = k.pesan.markup!.inline_keyboard.flat();
  assert.ok(tombol.some((x) => x.url === `https://nusainvite.test/p/${t}`));
  assert.ok(tombol.some((x) => x.callback_data === 'revisi:1'));
});

test('callback setuju lewat bot: klien dibalas, admin diberi tahu', async () => {
  await siapkan();
  const k = await kirimDan();
  terkirim = [];
  const h = await tanganiUpdate(deps, tekan(k.setuju, KLIEN));
  assert.equal(h.dibalas, true);
  assert.equal(await bolehTerbit(db, 1), true);
  assert.ok(terkirim.some((m) => m.chat === KLIEN && /akan diterbitkan admin/.test(m.text)));
  assert.ok(terkirim.some((m) => m.chat === ADMIN && /menyetujui pratinjau acara #1/.test(m.text)));
});

test('callback setuju dari orang lain ditolak sopan', async () => {
  await siapkan();
  const k = await kirimDan();
  terkirim = [];
  await tanganiUpdate(deps, tekan(k.setuju, 4242));
  assert.equal(await bolehTerbit(db, 1), false);
  assert.ok(terkirim.some((m) => m.chat === 4242 && /bukan pemilik/.test(m.text)));
  assert.ok(!terkirim.some((m) => m.chat === ADMIN));
});

test('callback revisi lewat bot: klien dibalas, admin diberi tahu', async () => {
  await siapkan();
  await kirimDan();
  terkirim = [];
  await tanganiUpdate(deps, tekan('revisi:1', KLIEN));
  assert.equal(await statusPersetujuan(db, 1), 'revisi');
  assert.ok(terkirim.some((m) => m.chat === KLIEN && /Tulis bagian yang perlu diubah/.test(m.text)));
  assert.ok(terkirim.some((m) => m.chat === ADMIN && /revisi pratinjau acara #1/.test(m.text)));
});
