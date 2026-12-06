import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { PGlite } from '@electric-sql/pglite';
import type { Db } from '../lib/db.ts';
import { tanganiUpdate, peranBot, type Update, type BotDeps } from '../lib/bot.ts';
import { kirimPratinjau } from '../lib/persetujuan.ts';
import { modeUjiDiizinkan } from '../lib/mode-uji.ts';

const pg = new PGlite();
const db: Db = { query: async (sql, params = []) => (await pg.query(sql, params as never[])).rows as never };
for (const f of fs.readdirSync(new URL('../supabase/migrations/', import.meta.url)).filter((x) => x.endsWith('.sql')).sort()) {
  await pg.exec(fs.readFileSync(new URL(`../supabase/migrations/${f}`, import.meta.url), 'utf8'));
}

const ADMIN = 777;
type Panggilan = { metode: string; body: Record<string, unknown> };
let panggilan: Panggilan[] = [];
let nomor = 5000;
const fetchImpl = (async (url: string, opt: { body: string }) => {
  panggilan.push({ metode: String(url).split('/').pop() as string, body: JSON.parse(opt.body) });
  return { ok: true, status: 200, json: async () => ({ ok: true, result: { message_id: ++nomor } }) } as never;
}) as never;
const deps: BotDeps = { db, appUrl: 'https://nusainvite.test', botToken: 'tkn', adminTgId: ADMIN, fetchImpl, allowTestMode: true };
const produksi: BotDeps = { ...deps, allowTestMode: false };

let uid = 1;
const pesan = (from: number, x: Partial<NonNullable<Update['message']>>): Update => {
  const n = uid++;
  return { update_id: n, message: { message_id: n, chat: { id: from }, from: { id: from, first_name: 'Adi' }, ...x } };
};
const tekan = (data: string, from: number): Update => ({
  update_id: uid++,
  callback_query: { id: `cb${uid}`, data, from: { id: from, first_name: 'Adi' }, message: { message_id: 5, chat: { id: from } } },
});
const kirimanKe = (metode: string) => panggilan.filter((p) => p.metode === metode);
const teksKe = (chat: number) => kirimanKe('sendMessage').filter((p) => p.body.chat_id === chat).map((p) => String(p.body.text));

async function siapkan() {
  await pg.exec(`truncate bot_updates, relay_pesan, audit, guests, event_sessions, members, orders, projects, mode_uji restart identity cascade`);
  panggilan = [];
}

/* Admin masuk mode klien, pesan, lalu menandai pesanannya sendiri lunas. */
async function jadiKlienLunas(): Promise<number> {
  await tanganiUpdate(deps, pesan(ADMIN, { text: '/modeklien' }));
  await tanganiUpdate(deps, pesan(ADMIN, { text: '/pesan boarding-pass' }));
  const [o] = await db.query<{ kode: string }>(`select kode from orders where tg_id = $1`, [ADMIN]);
  assert.ok(o, 'pesanan admin-sebagai-klien dibuat');
  await tanganiUpdate(deps, pesan(ADMIN, { text: `/lunas ${o.kode}` }));
  const [p] = await db.query<{ project_id: string }>(`select project_id::text from orders where kode = $1`, [o.kode]);
  assert.ok(p.project_id);
  panggilan = [];
  return Number(p.project_id);
}

test('flag env: hanya "1" yang mengaktifkan mode uji', () => {
  assert.equal(modeUjiDiizinkan({ ALLOW_TEST_MODE: '1' } as never), true);
  assert.equal(modeUjiDiizinkan({ ALLOW_TEST_MODE: 'true' } as never), false);
  assert.equal(modeUjiDiizinkan({} as never), false);
});

test('tanpa ALLOW_TEST_MODE, /modeklien diabaikan dan admin tetap admin', async () => {
  await siapkan();
  const h = await tanganiUpdate(produksi, pesan(ADMIN, { text: '/modeklien' }));
  assert.equal(h.dibalas, false);
  assert.equal(panggilan.length, 0);
  const [r] = await db.query<{ n: string }>(`select count(*)::text n from mode_uji`);
  assert.equal(r.n, '0');
  assert.equal(await peranBot(produksi, ADMIN), 'admin');
});

test('baris mode_uji sisa tidak berpengaruh kalau flag mati', async () => {
  await siapkan();
  await db.query(`insert into mode_uji (tg_id) values ($1)`, [ADMIN]);
  assert.equal(await peranBot(produksi, ADMIN), 'admin');
});

test('selain admin tidak bisa memakai /modeklien', async () => {
  await siapkan();
  const h = await tanganiUpdate(deps, pesan(900, { text: '/modeklien' }));
  assert.equal(h.dibalas, false);
  const [r] = await db.query<{ n: string }>(`select count(*)::text n from mode_uji`);
  assert.equal(r.n, '0');
});

test('/modeklien lalu /modeadmin mengganti peran admin', async () => {
  await siapkan();
  await tanganiUpdate(deps, pesan(ADMIN, { text: '/modeklien' }));
  assert.equal(await peranBot(deps, ADMIN), 'tamu');
  assert.ok(teksKe(ADMIN).some((t) => /Mode klien aktif/.test(t)));
  await tanganiUpdate(deps, pesan(ADMIN, { text: '/modeadmin' }));
  assert.equal(await peranBot(deps, ADMIN), 'admin');
});

test('mode klien: /pesan dan /lunas bekerja, notifikasi admin masuk chat yang sama', async () => {
  await siapkan();
  await tanganiUpdate(deps, pesan(ADMIN, { text: '/modeklien' }));
  await tanganiUpdate(deps, pesan(ADMIN, { text: '/pesan boarding-pass' }));
  assert.ok(teksKe(ADMIN).some((t) => /Pesanan dibuat/.test(t)));
  assert.ok(teksKe(ADMIN).some((t) => /Pesanan baru/.test(t)));
  const [o] = await db.query<{ kode: string }>(`select kode from orders where tg_id = $1`, [ADMIN]);
  panggilan = [];
  await tanganiUpdate(deps, pesan(ADMIN, { text: `/lunas ${o.kode}` }));
  assert.ok(teksKe(ADMIN).some((t) => /ditandai <b>lunas<\/b>/.test(t)));
  assert.ok(teksKe(ADMIN).some((t) => /Pembayaran .* diterima/.test(t)));
  assert.equal(await peranBot(deps, ADMIN), 'klien');
});

test('mode klien: pesan biasa diteruskan ke chat admin sendiri, reply terusan dibalas sebagai admin', async () => {
  await siapkan();
  const pid = await jadiKlienLunas();
  await tanganiUpdate(deps, pesan(ADMIN, { text: 'Tolong ganti jam akad' }));
  const fw = kirimanKe('forwardMessage');
  assert.equal(fw.length, 1);
  assert.equal(fw[0].body.chat_id, ADMIN);
  assert.equal(fw[0].body.from_chat_id, ADMIN);
  assert.ok(teksKe(ADMIN).some((t) => /diteruskan ke admin/.test(t)));
  const [m] = await db.query<{ admin_msg_id: string; project_id: string }>(
    `select admin_msg_id::text, project_id::text from relay_pesan order by admin_msg_id desc limit 1`);
  assert.equal(Number(m.project_id), pid);

  panggilan = [];
  await tanganiUpdate(deps, pesan(ADMIN, { text: 'Siap, kami ubah', reply_to_message: { message_id: Number(m.admin_msg_id) } }));
  const salin = kirimanKe('copyMessage');
  assert.equal(salin.length, 1);
  assert.equal(salin[0].body.chat_id, ADMIN);
  assert.equal(kirimanKe('forwardMessage').length, 0);
  assert.ok(teksKe(ADMIN).some((t) => /Terkirim ke klien/.test(t)));
});

test('mode klien: reply ke pesan yang bukan terusan dianggap pesan klien', async () => {
  await siapkan();
  await jadiKlienLunas();
  await tanganiUpdate(deps, pesan(ADMIN, { text: 'ini daftar tamu', reply_to_message: { message_id: 1 } }));
  assert.equal(kirimanKe('copyMessage').length, 0);
  assert.equal(kirimanKe('forwardMessage').length, 1);
});

test('mode klien: dokumen daftar tamu dan /rekap diperlakukan sebagai klien', async () => {
  await siapkan();
  await jadiKlienLunas();
  await tanganiUpdate(deps, pesan(ADMIN, { document: { file_id: 'csv1' }, caption: 'daftar tamu' }));
  assert.equal(kirimanKe('forwardMessage').length, 1);
  panggilan = [];
  await tanganiUpdate(deps, pesan(ADMIN, { text: '/rekap' }));
  assert.ok(teksKe(ADMIN).some((t) => /Rekap acara/.test(t)));

  await tanganiUpdate(deps, pesan(ADMIN, { text: '/modeadmin' }));
  panggilan = [];
  await tanganiUpdate(deps, pesan(ADMIN, { text: 'pesan admin biasa' }));
  assert.equal(kirimanKe('forwardMessage').length, 0);
});

test('mode klien: tombol setujui pratinjau bekerja dan notifikasi admin masuk chat yang sama', async () => {
  await siapkan();
  const pid = await jadiKlienLunas();
  await db.query(`update projects set draft_config = '{"nama1":"Adi","nama2":"Sari"}'::jsonb where id = $1`, [pid]);
  await db.query(`insert into event_sessions (project_id, nama, mulai, lokasi) values ($1, 'Akad', '2027-01-01T03:00:00Z', 'Masjid')`, [pid]);
  const k = await kirimPratinjau({ db, botToken: 'tkn', appUrl: 'https://nusainvite.test', fetchImpl }, pid);
  assert.equal(k.ok, true);
  const tombol = kirimanKe('sendMessage').flatMap((p) =>
    ((p.body.reply_markup as { inline_keyboard?: { callback_data?: string }[][] })?.inline_keyboard ?? []).flat());
  const setuju = tombol.find((x) => x.callback_data?.startsWith('setuju:'))!.callback_data!;
  panggilan = [];
  await tanganiUpdate(deps, tekan(setuju, ADMIN));
  assert.ok(teksKe(ADMIN).some((t) => /Terima kasih/.test(t)));
  assert.ok(teksKe(ADMIN).some((t) => /Klien menyetujui pratinjau/.test(t)));
  const [p] = await db.query<{ setuju_hash: string | null }>(`select setuju_hash from projects where id = $1`, [pid]);
  assert.ok(p.setuju_hash);
});

test('ejaan /modeclient dan /mode_klien juga dikenali', async () => {
  await siapkan();
  await tanganiUpdate(deps, pesan(ADMIN, { text: '/modeclient' }));
  assert.equal(await peranBot(deps, ADMIN), 'tamu');
  await tanganiUpdate(deps, pesan(ADMIN, { text: '/mode_admin' }));
  assert.equal(await peranBot(deps, ADMIN), 'admin');
  await tanganiUpdate(deps, pesan(ADMIN, { text: '/mode_klien@nusainvite_bot' }));
  assert.equal(await peranBot(deps, ADMIN), 'tamu');
});

test('/resetuji menghapus acara + pesanan uji admin saja, lalu admin bisa pesan ulang', async () => {
  await siapkan();
  // Acara klien asli (pemilik bukan admin) tidak boleh ikut terhapus.
  await db.query(`insert into projects (id, owner_tg_id) overriding system value values (900, 123)`);
  await db.query(`insert into members (project_id, tg_id, nama, peran) values (900, 123, 'Klien', 'klien'), (900, $1, 'Admin', 'petugas')`, [ADMIN]);
  const pid = await jadiKlienLunas();

  await tanganiUpdate(deps, pesan(ADMIN, { text: '/pesan boarding-pass' }));
  assert.equal((await db.query(`select 1 from orders where tg_id = $1 and status = 'menunggu_bayar'`, [ADMIN])).length, 0, 'diblokir acara berjalan');

  await tanganiUpdate(deps, pesan(ADMIN, { text: '/resetuji' }));
  assert.match(teksKe(ADMIN).at(-1)!, /1 acara, 1 pesanan/);
  assert.match(teksKe(ADMIN).at(-1)!, /Mode klien tetap aktif/);
  assert.equal((await db.query(`select 1 from projects where id = $1`, [pid])).length, 0);
  assert.equal((await db.query(`select 1 from projects where id = 900`)).length, 1, 'acara klien asli utuh');
  assert.equal((await db.query(`select 1 from mode_uji where tg_id = $1`, [ADMIN])).length, 1, 'mode klien tidak ikut terhapus');

  await tanganiUpdate(deps, pesan(ADMIN, { text: '/pesan boarding-pass' }));
  assert.equal((await db.query(`select 1 from orders where tg_id = $1`, [ADMIN])).length, 1, 'bisa pesan ulang');
});

test('/resetuji membersihkan sisa keanggotaan klien admin di acara orang lain', async () => {
  await siapkan();
  // Admin tercatat sebagai klien di acara milik orang lain (mis. acara demo) → /pesan akan ditolak.
  await db.query(`insert into projects (id, owner_tg_id) overriding system value values (900, 123)`);
  await db.query(`insert into members (project_id, tg_id, nama, peran) values (900, $1, 'Admin', 'klien')`, [ADMIN]);
  await tanganiUpdate(deps, pesan(ADMIN, { text: '/modeklien' }));

  await tanganiUpdate(deps, pesan(ADMIN, { text: '/pesan boarding-pass' }));
  assert.match(teksKe(ADMIN).at(-1)!, /sudah punya acara yang belum selesai/);

  await tanganiUpdate(deps, pesan(ADMIN, { text: '/resetuji' }));
  assert.match(teksKe(ADMIN).at(-1)!, /1 keanggotaan di acara orang lain/);
  assert.equal((await db.query(`select 1 from members where project_id = 900`)).length, 0, 'baris members dihapus');
  assert.equal((await db.query(`select 1 from projects where id = 900`)).length, 1, 'acaranya sendiri tidak dihapus');
  assert.equal((await db.query(`select 1 from mode_uji where tg_id = $1`, [ADMIN])).length, 1);

  await tanganiUpdate(deps, pesan(ADMIN, { text: '/pesan boarding-pass' }));
  assert.equal((await db.query(`select 1 from orders where tg_id = $1 and status = 'menunggu_bayar'`, [ADMIN])).length, 1, 'bisa pesan setelah reset');
  // Admin lain (petugas di acara itu) tetap utuh.
  assert.equal((await db.query(`select 1 from members where peran <> 'klien' or tg_id <> $1`, [ADMIN])).length, 0);
});

test('/resetuji diabaikan tanpa ALLOW_TEST_MODE atau dari selain admin', async () => {
  await siapkan();
  await jadiKlienLunas();
  await tanganiUpdate(produksi, pesan(ADMIN, { text: '/resetuji' }));
  await tanganiUpdate(deps, pesan(123, { text: '/resetuji' }));
  assert.equal((await db.query(`select 1 from projects`)).length, 1);
});
