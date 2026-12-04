import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { PGlite } from '@electric-sql/pglite';
import type { Db } from '../lib/db.ts';
import { tanganiUpdate, type Update, type BotDeps } from '../lib/bot.ts';
import { daftarLinkTamu, teksLinkTamu } from '../lib/link-tamu.ts';

const pg = new PGlite();
const db: Db = { query: async (sql, params = []) => (await pg.query(sql, params as never[])).rows as never };
for (const f of fs.readdirSync(new URL('../supabase/migrations/', import.meta.url)).filter((x) => x.endsWith('.sql')).sort()) {
  await pg.exec(fs.readFileSync(new URL(`../supabase/migrations/${f}`, import.meta.url), 'utf8'));
}

type Panggilan = { metode: string; body: Record<string, unknown>; form?: FormData };
let panggilan: Panggilan[] = [];
let nomor = 100;
const deps: BotDeps = {
  db,
  appUrl: 'https://nusainvite.test',
  botToken: 'token-uji',
  adminTgId: 777,
  fetchImpl: (async (url: string, opt: { body: string | FormData }) => {
    const metode = String(url).split('/').pop() as string;
    if (typeof opt.body === 'string') panggilan.push({ metode, body: JSON.parse(opt.body) });
    else panggilan.push({ metode, body: Object.fromEntries(opt.body.entries()), form: opt.body });
    return { ok: true, status: 200, json: async () => ({ ok: true, result: { message_id: ++nomor } }) } as never;
  }) as never,
};

let uid = 1000;
function pesan(from: number, x: Partial<NonNullable<Update['message']>>): Update {
  const n = uid++;
  return { update_id: n, message: { message_id: n, chat: { id: from }, from: { id: from, first_name: 'Rani' }, ...x } };
}
const kirimanKe = (metode: string) => panggilan.filter((p) => p.metode === metode);
const TOKEN_TAMU = 'tokbudi' + 'a'.repeat(30);

async function siapkan(terbit = true) {
  await pg.exec(`truncate bot_updates, relay_pesan, audit, guests, event_sessions, members, orders, projects restart identity cascade`);
  await db.query(`insert into projects (id, owner_tg_id, draft_config, published_config, published_at)
    values (1, 900, '{"nama1":"Rani","nama2":"Dimas"}'::text::jsonb, ${terbit ? `'{"nama1":"Rani","nama2":"Dimas"}'::text::jsonb, now()` : 'null, null'})`);
  await db.query(`insert into members (project_id, tg_id, nama, peran) values (1, 900, 'Rani', 'klien')`);
  panggilan = [];
}

test('teks klien setelah lunas diteruskan ke admin dan dua baris relay tersimpan', async () => {
  await siapkan();
  await tanganiUpdate(deps, pesan(900, { text: 'Tolong ganti jam akad ya' }));
  const fw = kirimanKe('forwardMessage');
  assert.equal(fw.length, 1);
  assert.equal(fw[0].body.chat_id, 777);
  assert.equal(fw[0].body.from_chat_id, 900);
  const header = kirimanKe('sendMessage').find((p) => p.body.chat_id === 777)!;
  assert.match(String(header.body.text), /Pesan dari klien/);
  assert.match(String(header.body.text), /Rani &amp; Dimas|Rani & Dimas/);
  const [r] = await db.query<{ n: string }>(`select count(*)::text n from relay_pesan where klien_tg_id = 900 and project_id = 1`);
  assert.equal(r.n, '2');
  assert.ok(kirimanKe('sendMessage').some((p) => p.body.chat_id === 900 && /diteruskan ke admin/.test(String(p.body.text))));
});

test('reply admin disalin ke klien yang benar', async () => {
  await siapkan();
  await tanganiUpdate(deps, pesan(900, { text: 'halo admin' }));
  const [m] = await db.query<{ admin_msg_id: string }>(`select admin_msg_id::text from relay_pesan order by admin_msg_id limit 1`);
  panggilan = [];
  await tanganiUpdate(deps, pesan(777, { text: 'Siap, kami ubah', reply_to_message: { message_id: Number(m.admin_msg_id) } }));
  const salin = kirimanKe('copyMessage');
  assert.equal(salin.length, 1);
  assert.equal(salin[0].body.chat_id, 900);
  assert.equal(salin[0].body.from_chat_id, 777);
  assert.ok(kirimanKe('sendMessage').some((p) => p.body.chat_id === 777 && /Terkirim ke klien/.test(String(p.body.text))));
});

test('reply ke pesan tanpa pemetaan memberi petunjuk', async () => {
  await siapkan();
  await tanganiUpdate(deps, pesan(777, { text: 'halo', reply_to_message: { message_id: 99999 } }));
  assert.equal(kirimanKe('copyMessage').length, 0);
  assert.ok(kirimanKe('sendMessage').some((p) => /Balas \(reply\) pesan terusan klien/.test(String(p.body.text))));
});

test('perintah admin tidak dianggap reply relay', async () => {
  await siapkan();
  await tanganiUpdate(deps, pesan(777, { text: '/pesanan', reply_to_message: { message_id: 1 } }));
  assert.equal(kirimanKe('copyMessage').length, 0);
  assert.ok(kirimanKe('sendMessage').some((p) => /Pesanan menunggu/.test(String(p.body.text))));
});

test('klien belum lunas tidak diteruskan dan foto tetap jadi bukti', async () => {
  await siapkan();
  await db.query(`insert into orders (tg_id, nama, kode, harga, project_id, status) values (900, 'Rani', 'NI-AAAAA', 1000, 1, 'menunggu_bayar')`);
  await tanganiUpdate(deps, pesan(900, { text: 'kapan jadi?' }));
  assert.equal(kirimanKe('forwardMessage').length, 0);
  await tanganiUpdate(deps, pesan(900, { photo: [{ file_id: 'f1' }] }));
  assert.equal(kirimanKe('forwardMessage').length, 0);
  const [o] = await db.query<{ status: string; bukti_file_id: string }>(`select status, bukti_file_id from orders where kode = 'NI-AAAAA'`);
  assert.equal(o.status, 'menunggu_verifikasi');
  assert.equal(o.bukti_file_id, 'f1');
});

test('/link sebelum terbit ditolak, sesudah terbit mengirim teks dan dokumen CSV', async () => {
  await siapkan(false);
  await tanganiUpdate(deps, pesan(900, { text: '/link' }));
  assert.ok(kirimanKe('sendMessage').some((p) => /setelah undangan diterbitkan/.test(String(p.body.text))));
  assert.equal(kirimanKe('sendDocument').length, 0);

  await siapkan(true);
  await db.query(`insert into guests (project_id, nama, kuota, token, qr_token) values (1, 'Budi', 2, $1, $2)`, [TOKEN_TAMU, 'qrbudi' + 'b'.repeat(30)]);
  await tanganiUpdate(deps, pesan(900, { text: '/link' }));
  const teks = kirimanKe('sendMessage').filter((p) => p.body.chat_id === 900);
  assert.ok(teks.some((p) => String(p.body.text).includes(`https://nusainvite.test/u/${TOKEN_TAMU}`)));
  const dok = kirimanKe('sendDocument');
  assert.equal(dok.length, 1);
  const berkas = dok[0].form!.get('document') as File;
  assert.equal(berkas.name, 'link-tamu.csv');
  assert.ok((await berkas.text()).includes(`Budi,2,https://nusainvite.test/u/${TOKEN_TAMU}`));
});

test('150 tamu dipecah menjadi beberapa pesan, masing-masing <= 4096 karakter', async () => {
  await siapkan();
  for (let i = 0; i < 150; i++) {
    await db.query(`insert into guests (project_id, nama, kuota, token, qr_token) values (1, $1, 1, $2, $3)`,
      [`Tamu ${String(i).padStart(3, '0')} Nama Panjang Sekali Untuk Uji`, `t${String(i).padStart(3, '0')}` + 'x'.repeat(40), `q${String(i).padStart(3, '0')}` + 'y'.repeat(40)]);
  }
  const rows = await daftarLinkTamu(db, 1, 'https://nusainvite.test');
  const pecahan = teksLinkTamu(rows);
  assert.ok(pecahan.length > 1);
  assert.match(pecahan[0], /^Link undangan tamu \(150\)/);
  for (const p of pecahan) assert.ok(p.length <= 4096);
  assert.equal(pecahan.join('\n').split('\n').length, 151);
});
