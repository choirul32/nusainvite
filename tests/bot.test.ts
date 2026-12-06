import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { PGlite } from '@electric-sql/pglite';
import type { Db } from '../lib/db.ts';
import { tanganiUpdate, type Update, type BotDeps } from '../lib/bot.ts';

const pg = new PGlite();
const db: Db = { query: async (sql, params = []) => (await pg.query(sql, params as never[])).rows as never };
for (const f of fs.readdirSync(new URL('../supabase/migrations/', import.meta.url)).filter((x) => x.endsWith('.sql')).sort()) {
  await pg.exec(fs.readFileSync(new URL(`../supabase/migrations/${f}`, import.meta.url), 'utf8'));
}

let terkirim: { url: string; body: { chat_id: number; text: string; reply_markup?: unknown } }[] = [];
const deps: BotDeps = {
  db,
  appUrl: 'https://nusainvite.test',
  botToken: 'token-uji',
  adminTgId: 777,
  paymentInfo: 'Transfer QRIS ke toko Nusainvite',
  fetchImpl: (async (url: string, opt: { body: string }) => {
    terkirim.push({ url: String(url), body: JSON.parse(opt.body) });
    return { ok: true, json: async () => ({ ok: true, result: { message_id: 1 } }) } as never;
  }) as never,
};

let id = 1;
function pesan(text: string, from = 900, updateId = id++): Update {
  return { update_id: updateId, message: { message_id: updateId, chat: { id: from }, from: { id: from, first_name: 'Rani' }, text } };
}

async function siapkan() {
  await pg.exec(`truncate bot_updates, login_codes, rsvp, checkins, audit, guests, event_sessions, members, orders, projects restart identity cascade`);
  await db.query(`insert into projects (id, owner_tg_id, draft_config, published_config, published_at)
    values (1, 900, '{"nama1":"Rani","nama2":"Dimas"}'::jsonb, '{"nama1":"Rani","nama2":"Dimas"}'::jsonb, now())`);
  await db.query(`insert into event_sessions (id, project_id, nama, mulai) values (1, 1, 'Resepsi', now())`);
  await db.query(`insert into members (project_id, tg_id, nama, peran) values (1, 900, 'Rani', 'klien'), (1, 901, 'Rio', 'petugas')`);
  terkirim = [];
  await pg.exec(`select setval(pg_get_serial_sequence('projects','id'), (select coalesce(max(id),1) from projects))`);
  await pg.exec(`select setval(pg_get_serial_sequence('event_sessions','id'), (select coalesce(max(id),1) from event_sessions))`);
  await pg.exec(`select setval(pg_get_serial_sequence('guests','id'), (select coalesce(max(id),1) from guests))`);
}

test('/notif menampilkan pengaturan dan bisa diubah pemilik', async () => {
  await siapkan();
  await tanganiUpdate(deps, pesan('/notif'));
  assert.match(terkirim[0].body.text, /Rekap harian: <b>aktif<\/b>/);

  await tanganiUpdate(deps, pesan('/notif rekap off'));
  assert.match(terkirim[1].body.text, /Rekap harian: <b>mati<\/b>/);
  const [p1] = await db.query<{ notif: unknown }>(`select notif from projects where id = 1`);
  assert.deepEqual(p1.notif, { rekap: false, rsvp: true });
});

test('balasan biasa hanya membawa tombol kecil « Menu, bukan menu penuh', async () => {
  await siapkan();
  await tanganiUpdate(deps, pesan('/tanya', 999));
  const rm = terkirim[0].body.reply_markup as { inline_keyboard?: { text: string; callback_data?: string }[][] } | undefined;
  assert.deepEqual(rm?.inline_keyboard?.flat().map((b) => b.callback_data), ['nav:baru']);
});

test('navigasi menu menukar isi pesan, bukan mengirim balon baru', async () => {
  await siapkan();
  await tanganiUpdate(deps, {
    update_id: 912,
    callback_query: { id: 'cb-4', data: 'nav:tamu', from: { id: 900, first_name: 'Rani' }, message: { message_id: 9, chat: { id: 55 } } },
  });
  assert.ok(terkirim.some((t) => t.url.endsWith('editMessageText')), 'editMessageText tidak dipanggil');
  const edit = terkirim.find((t) => t.url.endsWith('editMessageText'))!;
  assert.equal((edit.body as { message_id?: number }).message_id, 9);
  assert.ok(!terkirim.some((t) => t.url.endsWith('sendMessage')), 'tidak boleh mengirim pesan baru untuk navigasi');
});

test('/pengingat menampilkan tamu belum jawab dan teks siap kirim', async () => {
  await siapkan();
  await db.query(`insert into guests (project_id, nama, kuota, token) values (1, 'Budi', 2, 'aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa')`);
  await tanganiUpdate(deps, pesan('/pengingat'));
  const t = terkirim[0].body.text;
  assert.match(t, /belum menjawab/);
  assert.match(t, /Teks siap kirim/);
});

test('nav:utama mengembalikan menu kategori', async () => {
  await siapkan();
  await tanganiUpdate(deps, {
    update_id: 911,
    callback_query: { id: 'cb-3', data: 'nav:utama', from: { id: 900, first_name: 'Rani' }, message: { message_id: 7, chat: { id: 55 } } },
  });
  assert.ok(terkirim.some((t) => /Pilih kategori/.test(t.body.text)));
});

test('ketukan tombol menu diolah sebagai perintah', async () => {
  await siapkan();
  const h = await tanganiUpdate(deps, pesan('📊 Rekap'));
  assert.equal(h.dibalas, true);
  assert.match(terkirim[0].body.text, /Rekap acara/);
});

test('callback_query menu:rekap dijawab dan dijalankan', async () => {
  await siapkan();
  const h = await tanganiUpdate(deps, {
    update_id: 900,
    callback_query: { id: 'cb-1', data: 'menu:/rekap', from: { id: 900, first_name: 'Rani' }, message: { message_id: 5, chat: { id: 55 } } },
  });
  assert.equal(h.dibalas, true);
  assert.ok(terkirim.some((t) => t.url.endsWith('answerCallbackQuery')), 'answerCallbackQuery dipanggil');
  assert.ok(terkirim.some((t) => /Rekap acara/.test(t.body.text)));
});

test('/start dari pengguna baru: sambutan + tombol contoh, paket, tanya admin', async () => {
  await siapkan();
  const h = await tanganiUpdate(deps, pesan('/start', 12345));
  assert.equal(h.dibalas, true);
  const rm = terkirim[0].body.reply_markup as { inline_keyboard: { callback_data?: string }[][] };
  assert.deepEqual(rm.inline_keyboard.flat().map((b) => b.callback_data), ['menu:/contoh', 'menu:/template', 'menu:/tanya']);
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

test('/template menampilkan template dan harganya', async () => {
  await siapkan();
  await tanganiUpdate(deps, pesan('/template', 12345));
  assert.match(terkirim[0].body.text, /Boarding Pass/);
  assert.match(terkirim[0].body.text, /49\.000/);
});

test('bukti transfer berupa foto menyimpan file_id dan memberitahu admin', async () => {
  await siapkan();
  await tanganiUpdate(deps, pesan('/pesan boarding-pass', 4321));
  terkirim = [];
  await tanganiUpdate(deps, {
    update_id: 9999,
    message: { message_id: 9999, chat: { id: 55 }, from: { id: 4321, first_name: 'Rani' }, photo: [{ file_id: 'foto-bukti-1' }] },
  });
  const [o] = await db.query<{ status: string; bukti_file_id: string }>(`select status, bukti_file_id from orders`);
  assert.equal(o.status, 'menunggu_verifikasi');
  assert.equal(o.bukti_file_id, 'foto-bukti-1');
  const kartu = terkirim.find((x) => x.url.endsWith('sendPhoto'))!;
  const b = kartu.body as unknown as { chat_id: number; photo: string; caption: string; reply_markup: { inline_keyboard: { callback_data: string }[][] } };
  assert.equal(b.chat_id, 777);
  assert.equal(b.photo, 'foto-bukti-1');
  assert.match(b.caption, /NI-/);
  assert.deepEqual(b.reply_markup.inline_keyboard.flat().map((x) => x.callback_data.slice(0, 6)), ['psn:l:', 'psn:t:']);
});


const menuLabel = (t: { body: { reply_markup?: unknown } }) =>
  ((t.body.reply_markup as { inline_keyboard?: { text: string }[][] })?.inline_keyboard || []).flat().map((b) => b.text);
const adaWebApp = (t: { body: { reply_markup?: unknown } }) =>
  ((t.body.reply_markup as { inline_keyboard?: { web_app?: unknown }[][] })?.inline_keyboard || []).flat().some((b) => b.web_app);

test('/notif menampilkan pengaturan klien dan format salah ditangani', async () => {
  await siapkan();
  await tanganiUpdate(deps, pesan('/notif rekap'));
  assert.match(terkirim[0].body.text, /Format:/);
});

test('/notif ditolak untuk petugas', async () => {
  await siapkan();
  await tanganiUpdate(deps, pesan('/notif rekap off', 901));
  assert.match(terkirim[0].body.text, /untuk klien/);
  const [p1] = await db.query<{ notif: unknown }>(`select notif from projects where id = 1`);
  assert.deepEqual(p1.notif, {}, 'petugas tidak mengubah pengaturan');
});

test('klien mengirim /terbit, /tema, /tamu, /sesi, /petugas, /buat, /masuk: ditolak sopan', async () => {
  await siapkan();
  for (const c of ['/terbit', '/tema biru', '/tamu Budi | 2', '/sesi X | 2027-01-01 10:00', '/petugas 123456', '/buat A & B', '/masuk']) {
    terkirim = [];
    await tanganiUpdate(deps, pesan(c));
    assert.match(terkirim[0].body.text, /Bagian ini dikerjakan admin\. Kirim pesan biasa di chat ini/, c);
  }
  const [{ n }] = await db.query<{ n: string }>(`select count(*)::text n from login_codes`);
  assert.equal(n, '0');
  const [{ g }] = await db.query<{ g: string }>(`select count(*)::text g from guests`);
  assert.equal(g, '0');
});

test('/start klien: sambutan 3 tombol jualan dulu, lalu menu klien', async () => {
  await siapkan();
  await tanganiUpdate(deps, pesan('/start'));
  assert.ok(terkirim.every((t) => !adaWebApp(t)), 'klien tidak boleh dapat web_app');
  const tombolJualan = (terkirim[0].body.reply_markup as { inline_keyboard?: { callback_data?: string }[][] })
    .inline_keyboard?.flat().map((b) => b.callback_data);
  assert.deepEqual(tombolJualan, ['menu:/contoh', 'menu:/template', 'menu:/tanya']);
  const label = terkirim.flatMap(menuLabel);
  assert.ok(label.includes('📊 Rekap') && label.includes('🔗 Link tamu'), label.join(', '));
  assert.ok(!label.some((l) => /dashboard/i.test(l)));
  assert.ok(!terkirim.some((t) => Boolean((t.body.reply_markup as { keyboard?: unknown })?.keyboard)));
});

test('/start admin dan petugas mendapat tombol web_app + petunjuk /masuk', async () => {
  await siapkan();
  for (const id of [777, 901]) {
    terkirim = [];
    await tanganiUpdate(deps, pesan('/start', id));
    assert.equal(terkirim[0].body.reply_markup && (terkirim[0].body.reply_markup as { inline_keyboard: { web_app: { url: string } }[][] }).inline_keyboard[0][0].web_app.url,
      id === 777 ? 'https://nusainvite.test/app/semua' : 'https://nusainvite.test/app');
    assert.match(terkirim[0].body.text, /\/masuk/);
  }
});

test('/start tanpa HTTPS mengirim tautan teks, bukan tombol web_app', async () => {
  await siapkan();
  await tanganiUpdate({ ...deps, appUrl: 'http://localhost:3000' }, pesan('/start', 777));
  assert.match(terkirim[0].body.text, /http:\/\/localhost:3000\/app/);
  assert.equal(terkirim.some(adaWebApp), false);
});

test('nav:grup lama kembali ke menu utama tanpa error', async () => {
  await siapkan();
  const h = await tanganiUpdate(deps, {
    update_id: 910,
    callback_query: { id: 'cb-2', data: 'nav:acara', from: { id: 900, first_name: 'Rani' }, message: { message_id: 6, chat: { id: 55 } } },
  });
  assert.equal(h.dibalas, true);
  assert.ok(terkirim.some((t) => menuLabel(t).includes('📊 Rekap')));
});

test('balasan ke klien membawa « Menu; /bantuan membawa menu penuh', async () => {
  await siapkan();
  await tanganiUpdate(deps, pesan('/rekap'));
  const rm = terkirim[0].body.reply_markup as { inline_keyboard?: { callback_data?: string }[][] } | undefined;
  assert.ok(rm?.inline_keyboard?.flat().some((b) => b.callback_data === 'nav:baru'), '« Menu tidak ikut di balasan');
  terkirim = [];
  await tanganiUpdate(deps, pesan('/bantuan'));
  assert.ok(menuLabel(terkirim[0]).includes('📊 Rekap'));
});

test('/rekap klien mengirim angka dari database', async () => {
  await siapkan();
  const [g] = await db.query<{ id: string }>(
    `insert into guests (project_id, nama, kuota, token, qr_token) values (1, 'Budi', 2, $1, $2) returning id::text`,
    ['a'.repeat(40), 'q'.repeat(40)],
  );
  await db.query(`insert into rsvp (guest_id, session_id, status, jumlah_orang) values ($1, 1, 'hadir', 2)`, [g.id]);
  await tanganiUpdate(deps, pesan('/rekap', 900));
  assert.match(terkirim[0].body.text, /Diundang 1/);
  assert.match(terkirim[0].body.text, /Akan datang 2 orang/);
});

test('/masuk petugas mendapat kode untuk acaranya', async () => {
  await siapkan();
  await tanganiUpdate(deps, pesan('/masuk', 901));
  const teks = terkirim[0].body.text;
  assert.ok(teks.match(/<code>([A-HJ-NP-Z2-9]{4}-[A-HJ-NP-Z2-9]{4})<\/code>/)?.[1], 'kode masuk ada di balasan');
  assert.match(teks, /nusainvite\.test\/masuk/);
  const [baris] = await db.query<{ dipakai_pada: string | null; project_id: string }>(
    `select dipakai_pada::text, project_id::text from login_codes where tg_id = 901`);
  assert.equal(baris.dipakai_pada, null);
  assert.equal(baris.project_id, '1');
});

test('/masuk admin mendapat kode dengan project null', async () => {
  await siapkan();
  await tanganiUpdate(deps, pesan('/masuk', 777));
  assert.match(terkirim[0].body.text, /<code>[A-HJ-NP-Z2-9]{4}-[A-HJ-NP-Z2-9]{4}<\/code>/);
  const [baris] = await db.query<{ project_id: string | null }>(`select project_id::text from login_codes where tg_id = 777`);
  assert.equal(baris.project_id, null);
});

test('/masuk dari pengguna tak dikenal ditolak sopan', async () => {
  await siapkan();
  await tanganiUpdate(deps, pesan('/masuk', 5555));
  assert.match(terkirim[0].body.text, /hanya untuk admin dan petugas/);
  const r = await db.query(`select 1 from login_codes`);
  assert.equal(r.length, 0);
});

test('/pesan hanya membuat order: tanpa project dan anggota', async () => {
  await siapkan();
  await tanganiUpdate(deps, pesan('/pesan boarding-pass', 4321));
  assert.match(terkirim[0].body.text, /NI-[A-Z0-9]{5}/);
  const [o] = await db.query<{ status: string; harga: number; tg_id: string; project_id: string | null }>(
    `select status, harga, tg_id::text, project_id::text from orders`);
  assert.equal(o.status, 'menunggu_bayar');
  assert.equal(o.harga, 49000);
  assert.equal(o.tg_id, '4321');
  assert.equal(o.project_id, null);
  assert.equal((await db.query(`select 1 from members where tg_id = 4321`)).length, 0);
  assert.equal((await db.query(`select 1 from projects where owner_tg_id = 4321`)).length, 0);
});

test('/pesan paket yang sama tidak menggandakan pesanan; klien dengan acara berjalan ditolak', async () => {
  await siapkan();
  await tanganiUpdate(deps, pesan('/pesan boarding-pass', 4321));
  terkirim = [];
  await tanganiUpdate(deps, pesan('/pesan boarding-pass', 4321));
  assert.match(terkirim[0].body.text, /Nomor pesanan/);
  await tanganiUpdate(deps, pesan('/pesan boarding-pass', 900));
  assert.match(terkirim[1].body.text, /sudah punya acara/);
  assert.equal((await db.query(`select 1 from orders`)).length, 1);
});

test('/lunas hanya admin; membuat project + member klien + mengisi orders.project_id; dua kali tidak menggandakan', async () => {
  await siapkan();
  await tanganiUpdate(deps, pesan('/pesan boarding-pass', 4321));
  const [o] = await db.query<{ kode: string }>(`select kode from orders`);

  terkirim = [];
  await tanganiUpdate(deps, pesan(`/lunas ${o.kode}`, 4321));
  assert.match(terkirim[0].body.text, /hanya untuk admin/i);
  assert.equal((await db.query(`select 1 from projects where owner_tg_id = 4321`)).length, 0);

  terkirim = [];
  await tanganiUpdate(deps, pesan(`/lunas ${o.kode}`, 777));
  assert.match(terkirim[0].body.text, /lunas/);
  const notif = terkirim.find((t) => t.body.chat_id === 4321);
  assert.ok(notif, 'klien diberi tahu');
  assert.match(notif.body.text, /diterima ✅/);
  assert.match(notif.body.text, /kirim data acaramu/);

  const [o2] = await db.query<{ status: string; project_id: string }>(`select status, project_id::text from orders`);
  assert.equal(o2.status, 'lunas');
  const [m] = await db.query<{ project_id: string; peran: string }>(`select project_id::text, peran from members where tg_id = 4321`);
  assert.equal(m.peran, 'klien');
  assert.equal(m.project_id, o2.project_id);
  const [p] = await db.query<{ owner_tg_id: string; template_id: string | null }>(`select owner_tg_id::text, template_id::text from projects where id = $1`, [o2.project_id]);
  assert.equal(p.owner_tg_id, '4321');
  assert.ok(p.template_id);

  terkirim = [];
  await tanganiUpdate(deps, pesan(`/lunas ${o.kode}`, 777));
  assert.match(terkirim[0].body.text, /sudah lunas/);
  assert.equal((await db.query(`select 1 from projects where owner_tg_id = 4321`)).length, 1);
  assert.equal((await db.query(`select 1 from members where tg_id = 4321`)).length, 1);
});

test('/lunas pesanan data lama (project sudah ada) memakai ulang project dan menjadikan klien', async () => {
  await siapkan();
  await db.query(`insert into projects (id, owner_tg_id, draft_config) values (50, 4400, '{}'::jsonb)`);
  await db.query(`insert into members (project_id, tg_id, nama, peran) values (50, 4400, 'Lama', 'pemilik')`);
  await db.query(`insert into orders (project_id, tg_id, nama, kode, harga) values (50, 4400, 'Lama', 'NI-LAMA2', 49000)`);
  await tanganiUpdate(deps, pesan('/lunas NI-LAMA2', 777));
  const [o] = await db.query<{ status: string; project_id: string }>(`select status, project_id::text from orders where kode = 'NI-LAMA2'`);
  assert.equal(o.status, 'lunas');
  assert.equal(o.project_id, '50');
  assert.equal((await db.query(`select 1 from projects where owner_tg_id = 4400`)).length, 1);
  const [m] = await db.query<{ peran: string }>(`select peran from members where tg_id = 4400 and project_id = 50`);
  assert.equal(m.peran, 'klien');
});

test('/tolak memberi tahu pemesan lewat tg_id pesanan', async () => {
  await siapkan();
  await tanganiUpdate(deps, pesan('/pesan boarding-pass', 4321));
  const [o] = await db.query<{ kode: string }>(`select kode from orders`);
  terkirim = [];
  await tanganiUpdate(deps, pesan(`/tolak ${o.kode}`, 777));
  assert.ok(terkirim.some((t) => t.body.chat_id === 4321 && /dibatalkan/.test(t.body.text)));
});
