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
    return { ok: true, json: async () => ({ ok: true }) } as never;
  }) as never,
};

let id = 1;
function pesan(text: string, from = 900, updateId = id++): Update {
  return { update_id: updateId, message: { message_id: updateId, chat: { id: from }, from: { id: from, first_name: 'Rani' }, text } };
}

async function siapkan() {
  await pg.exec(`truncate bot_updates, rsvp, checkins, audit, guests, event_sessions, members, orders, projects restart identity cascade`);
  await db.query(`insert into projects (id, owner_tg_id, draft_config, published_config, published_at)
    values (1, 900, '{"nama1":"Rani","nama2":"Dimas"}'::jsonb, '{"nama1":"Rani","nama2":"Dimas"}'::jsonb, now())`);
  await db.query(`insert into event_sessions (id, project_id, nama, mulai) values (1, 1, 'Resepsi', now())`);
  await db.query(`insert into members (project_id, tg_id, nama, peran) values (1, 900, 'Rani', 'pemilik'), (1, 901, 'Rio', 'petugas')`);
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

test('/notif ditolak untuk petugas dan format salah', async () => {
  await siapkan();
  await tanganiUpdate(deps, pesan('/notif rekap off', 901));
  assert.match(terkirim[0].body.text, /Hanya pemilik/);

  await tanganiUpdate(deps, pesan('/notif rekap'));
  assert.match(terkirim[1].body.text, /Format:/);
});

test('/tema mengganti tema di draft dan versi terbit', async () => {
  await siapkan();
  await tanganiUpdate(deps, pesan('/tema biru'));
  assert.match(terkirim[0].body.text, /Tema diganti ke <b>biru<\/b>/);
  const [p1] = await db.query<{ draft: unknown; terbit: unknown }>(
    `select draft_config draft, published_config terbit from projects where id = 1`,
  );
  assert.equal((p1.draft as { tema?: string }).tema, 'biru');
  assert.equal((p1.terbit as { tema?: string }).tema, 'biru');
  assert.equal((p1.terbit as { nama1?: string }).nama1, 'Rani', 'nama tidak hilang');
});

test('/tema menolak pilihan asing dan bukan pemilik', async () => {
  await siapkan();
  await tanganiUpdate(deps, pesan('/tema ungu'));
  assert.match(terkirim[0].body.text, /Pilihan tema/);

  await tanganiUpdate(deps, pesan('/tema biru', 901));
  assert.match(terkirim[1].body.text, /Hanya pemilik/);
});

test('/start pemilik mengirim menu inline (bukan keyboard)', async () => {
  await siapkan();
  await tanganiUpdate(deps, pesan('/start'));

  const inline = terkirim.find((t) => {
    const rm = t.body.reply_markup as { inline_keyboard?: { text: string; callback_data?: string }[][] } | undefined;
    return Boolean(rm?.inline_keyboard?.some((baris) => baris.some((b) => (b.callback_data || '').startsWith('menu:'))));
  });
  assert.ok(inline, 'tidak ada menu inline');

  const rm = inline.body.reply_markup as { inline_keyboard: { text: string; callback_data: string }[][] };
  const label = rm.inline_keyboard.flat().map((b) => b.text);
  assert.ok(label.includes('👥 Tamu'), `label: ${label.join(', ')}`);
  assert.ok(label.includes('📊 Rekap'));
  assert.ok(label.includes('🎨 Tampilan'));

  const adaReplyKeyboard = terkirim.some((t) => Boolean((t.body.reply_markup as { keyboard?: unknown })?.keyboard));
  assert.equal(adaReplyKeyboard, false, 'menu tetap tidak boleh memakai reply keyboard');
  assert.ok(terkirim.some((t) => Boolean((t.body.reply_markup as { remove_keyboard?: boolean })?.remove_keyboard)), 'keyboard lama dibersihkan');
});

test('nav:acara membuka submenu dengan tombol kembali', async () => {
  await siapkan();
  const h = await tanganiUpdate(deps, {
    update_id: 910,
    callback_query: { id: 'cb-2', data: 'nav:acara', from: { id: 900, first_name: 'Rani' }, message: { message_id: 6, chat: { id: 55 } } },
  });
  assert.equal(h.dibalas, true);
  const msg = terkirim.find((t) => /Acara/.test(t.body.text) && Boolean((t.body.reply_markup as { inline_keyboard?: unknown })?.inline_keyboard));
  assert.ok(msg, 'submenu tidak terkirim');
  const labels = (msg.body.reply_markup as { inline_keyboard: { text: string }[][] }).inline_keyboard.flat().map((b) => b.text);
  assert.ok(labels.includes('📅 Tambah sesi'));
  assert.ok(labels.some((l) => l.includes('Menu utama')), 'tidak ada tombol kembali');
});

test('balasan ke pemilik otomatis menyertakan menu', async () => {
  await siapkan();
  await tanganiUpdate(deps, pesan('/rekap'));
  const rm = terkirim[0].body.reply_markup as { inline_keyboard?: { callback_data?: string }[][] } | undefined;
  assert.ok(rm?.inline_keyboard?.flat().some((b) => (b.callback_data || '').startsWith('nav:')), 'menu tidak ikut di balasan');
});

test('balasan ke non-anggota tidak menyertakan menu', async () => {
  await siapkan();
  await tanganiUpdate(deps, pesan('/template', 999));
  const rm = terkirim[0].body.reply_markup as { inline_keyboard?: unknown } | undefined;
  assert.equal(Boolean(rm?.inline_keyboard), false);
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

test('/buat untuk pemilik yang sudah punya acara memberi arahan, bukan error', async () => {
  await siapkan();
  await tanganiUpdate(deps, pesan('/buat'));
  assert.doesNotMatch(terkirim[0].body.text, /tidak dikenal/);
  assert.match(terkirim[0].body.text, /sudah punya acara/);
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

test('/start dari pengguna baru mengarah ke katalog', async () => {
  await siapkan();
  const h = await tanganiUpdate(deps, pesan('/start', 12345));
  assert.equal(h.dibalas, true);
  assert.match(terkirim[0].body.text, /\/template/);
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
  const rm = terkirim[0].body.reply_markup as { inline_keyboard?: { web_app?: unknown }[][] } | undefined;
  const adaWebApp = (rm?.inline_keyboard || []).flat().some((b) => b.web_app);
  assert.equal(adaWebApp, false, 'tanpa HTTPS tidak boleh ada tombol web_app');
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

test('/masuk mengirim kode sekali pakai dan tautan halaman masuk', async () => {
  await siapkan();
  await tanganiUpdate(deps, pesan('/masuk', 901));
  const teks = terkirim[0].body.text;
  const kode = teks.match(/<code>([A-HJ-NP-Z2-9]{4}-[A-HJ-NP-Z2-9]{4})<\/code>/)?.[1];
  assert.ok(kode, 'kode masuk ada di balasan');
  assert.match(teks, /nusainvite\.test\/masuk/);
  const [baris] = await db.query<{ dipakai_pada: string | null }>(
    `select dipakai_pada::text from login_codes where tg_id = 901`,
  );
  assert.equal(baris.dipakai_pada, null, 'kode belum terpakai saat baru dikirim');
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

test('/sesi tanpa waktu dijawab format, tidak error', async () => {
  await siapkan();
  await tanganiUpdate(deps, pesan('/sesi Resepsi'));
  assert.match(terkirim[0].body.text, /YYYY-MM-DD/);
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

test('/template menampilkan template dan harganya', async () => {
  await siapkan();
  await tanganiUpdate(deps, pesan('/template', 12345));
  assert.match(terkirim[0].body.text, /Boarding Pass/);
  assert.match(terkirim[0].body.text, /49\.000/);
});

test('/pesan membuat project, anggota pemilik, dan order menunggu bayar', async () => {
  await siapkan();
  await tanganiUpdate(deps, pesan('/pesan boarding-pass', 4321));
  assert.match(terkirim[0].body.text, /NI-[A-Z0-9]{5}/);
  const [m] = await db.query<{ project_id: string; peran: string }>(`select project_id::text, peran from members where tg_id = 4321`);
  assert.equal(m.peran, 'pemilik');
  const [o] = await db.query<{ status: string; harga: number }>(`select status, harga from orders where project_id = $1`, [m.project_id]);
  assert.equal(o.status, 'menunggu_bayar');
  assert.equal(o.harga, 49000);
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
  assert.ok(terkirim.some((x) => x.body.chat_id === 777 && /NI-/.test(x.body.text)));
});

test('/lunas hanya admin, lalu undangan boleh terbit', async () => {
  await siapkan();
  await tanganiUpdate(deps, pesan('/pesan boarding-pass', 4321));
  const [o] = await db.query<{ kode: string }>(`select kode from orders`);
  const [m] = await db.query<{ project_id: string }>(`select project_id::text from members where tg_id = 4321`);

  terkirim = [];
  await tanganiUpdate(deps, pesan(`/lunas ${o.kode}`, 4321));
  assert.match(terkirim[0].body.text, /hanya untuk admin/i);

  terkirim = [];
  await tanganiUpdate(deps, pesan(`/lunas ${o.kode}`, 777));
  assert.match(terkirim[0].body.text, /lunas/);
  const [o2] = await db.query<{ status: string }>(`select status from orders`);
  assert.equal(o2.status, 'lunas');

  // sekarang pemilik bisa melengkapi dan menerbitkan
  const pid = m.project_id;
  await db.query(`update projects set draft_config = '{"nama1":"Rani","nama2":"Dimas"}'::jsonb where id = $1`, [pid]);
  await db.query(`insert into event_sessions (project_id, nama, mulai) values ($1, 'Resepsi', now())`, [pid]);
  terkirim = [];
  await tanganiUpdate(deps, pesan('/terbit', 4321));
  assert.match(terkirim[0].body.text, /diterbitkan/i);
});

test('sebelum lunas, /terbit ditolak', async () => {
  await siapkan();
  await tanganiUpdate(deps, pesan('/pesan boarding-pass', 4321));
  const [m] = await db.query<{ project_id: string }>(`select project_id::text from members where tg_id = 4321`);
  await db.query(`update projects set draft_config = '{"nama1":"Rani","nama2":"Dimas"}'::jsonb where id = $1`, [m.project_id]);
  await db.query(`insert into event_sessions (project_id, nama, mulai) values ($1, 'Resepsi', now())`, [m.project_id]);
  terkirim = [];
  await tanganiUpdate(deps, pesan('/terbit', 4321));
  assert.match(terkirim[0].body.text, /belum lunas/i);
});
