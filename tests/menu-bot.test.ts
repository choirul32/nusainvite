import test from 'node:test';
import assert from 'node:assert/strict';
import { tanganiUpdate, type Update, type BotDeps } from '../lib/bot.ts';
import { kirimPratinjau, setujui, hashDraft } from '../lib/persetujuan.ts';

import { siapkanDb } from './bantu.ts';
const { pg, db } = await siapkanDb();

const ADMIN = 777;
const KLIEN = 900;
const TAMU = 4321;
type Kb = { inline_keyboard?: { text: string; callback_data?: string; url?: string; web_app?: { url: string } }[][]; force_reply?: boolean };
type Panggilan = { metode: string; body: Record<string, unknown> & { chat_id?: number; text?: string; caption?: string; reply_markup?: Kb } };
let panggilan: Panggilan[] = [];
let nomor = 100;
const fetchImpl = (async (url: string, opt: { body: string }) => {
  panggilan.push({ metode: String(url).split('/').pop() as string, body: JSON.parse(opt.body) });
  return { ok: true, status: 200, json: async () => ({ ok: true, result: { message_id: ++nomor } }) } as never;
}) as never;
const deps: BotDeps = { db, appUrl: 'https://nusainvite.test', botToken: 'tkn', adminTgId: ADMIN, fetchImpl, paymentInfo: 'QRIS' };

let uid = 1;
const pesan = (from: number, x: Partial<NonNullable<Update['message']>>): Update => {
  const n = uid++;
  return { update_id: n, message: { message_id: n, chat: { id: from }, from: { id: from, first_name: 'Uji' }, ...x } };
};
const teks = (from: number, t: string) => pesan(from, { text: t });
const tekan = (data: string, from: number, msg: Partial<NonNullable<NonNullable<Update['callback_query']>['message']>> = {}): Update => ({
  update_id: uid++,
  callback_query: { id: `cb${uid}`, data, from: { id: from }, message: { message_id: 55, chat: { id: from }, ...msg } },
});
const dari = (metode: string) => panggilan.filter((p) => p.metode === metode);
const label = (p?: Panggilan) => (p?.body.reply_markup?.inline_keyboard ?? []).flat().map((b) => b.text);
const data = (p?: Panggilan) => (p?.body.reply_markup?.inline_keyboard ?? []).flat().map((b) => b.callback_data);
const semuaLabelKe = (chat: number) => dari('sendMessage').filter((p) => p.body.chat_id === chat).flatMap(label);
const terakhirKe = (chat: number) => dari('sendMessage').filter((p) => p.body.chat_id === chat).at(-1);

async function siapkan() {
  await pg.exec(`truncate bot_updates, relay_pesan, audit, guests, event_sessions, members, orders, projects, mode_uji restart identity cascade`);
  await db.query(`insert into projects (id, owner_tg_id, draft_config) values (1, ${KLIEN}, '{"nama1":"Rani","nama2":"Dimas"}'::jsonb)`);
  await db.query(`insert into members (project_id, tg_id, nama, peran) values (1, ${KLIEN}, 'Rani', 'klien')`);
  await pg.exec(`select setval(pg_get_serial_sequence('projects','id'), 1)`);
  panggilan = [];
}

async function pesananTamuDenganBukti(): Promise<string> {
  await tanganiUpdate(deps, teks(TAMU, '/pesan boarding-pass'));
  await tanganiUpdate(deps, pesan(TAMU, { photo: [{ file_id: 'bukti-1' }] }));
  const [o] = await db.query<{ kode: string }>(`select kode from orders where tg_id = $1`, [TAMU]);
  panggilan = [];
  return o.kode;
}

test('menu tamu: tombol Bayar hanya muncul kalau ada pesanan belum lunas', async () => {
  await siapkan();
  await tanganiUpdate(deps, tekan('nav:baru', TAMU));
  assert.ok(!label(terakhirKe(TAMU)).includes('💳 Bayar'));
  assert.ok(label(terakhirKe(TAMU)).includes('💰 Paket & harga'));
  await tanganiUpdate(deps, teks(TAMU, '/pesan boarding-pass'));
  panggilan = [];
  await tanganiUpdate(deps, tekan('nav:baru', TAMU));
  assert.ok(label(terakhirKe(TAMU)).includes('💳 Bayar'));
});

test('/template memberi tombol Pilih ini per paket; /pesan tanpa argumen minta pilih template', async () => {
  await siapkan();
  await tanganiUpdate(deps, teks(TAMU, '/template'));
  assert.ok(dari('sendMessage').filter((p) => p.body.chat_id === TAMU).flatMap(data).includes('menu:/pilih boarding-pass'));

  /* Katalog sekarang berisi 3 template (boarding-pass, biru, bunga), jadi /pesan tanpa
     argumen tidak boleh menebak: bot harus meminta klien memilih dulu. */
  await tanganiUpdate(deps, tekan('menu:/pesan', TAMU));
  const [kosong] = await db.query<{ n: string }>(`select count(*)::text n from orders where tg_id = $1`, [TAMU]);
  assert.equal(kosong.n, '0', 'tidak boleh membuat pesanan tanpa template terpilih');
  assert.ok(
    dari('sendMessage').filter((p) => p.body.chat_id === TAMU).some((p) => /Pilih paketnya dulu/.test(p.body.text || '')),
    'bot harus meminta klien memilih paket',
  );

  /* Dengan kode template eksplisit, pesanan dibuat. */
  await tanganiUpdate(deps, tekan('menu:/pesan', TAMU));
  await tanganiUpdate(deps, teks(TAMU, '/pesan boarding-pass'));
  const [o] = await db.query<{ n: string; kode: string | null }>(
    `select count(*)::text n, max(template_id)::text as "kode" from orders where tg_id = $1`,
    [TAMU],
  );
  assert.equal(o.n, '1');
  assert.ok(o.kode, 'pesanan harus menunjuk template');
});

test('« Menu mengirim menu penuh sebagai pesan baru', async () => {
  await siapkan();
  await tanganiUpdate(deps, tekan('nav:baru', KLIEN));
  assert.equal(dari('editMessageText').length, 0);
  assert.ok(label(terakhirKe(KLIEN)).includes('👁 Pratinjau'));
  assert.ok(label(terakhirKe(KLIEN)).includes('💬 Hubungi admin'));
});

test('tamu tanpa pesanan dapat menu ringkas: 3 tombol jualan, tanpa menu klien', async () => {
  await siapkan();
  await tanganiUpdate(deps, tekan('nav:baru', TAMU));
  const l = label(terakhirKe(TAMU));
  assert.ok(l.includes('👀 Lihat contoh') && l.includes('💰 Paket & harga') && l.includes('💬 Tanya admin'), l.join(', '));
  assert.ok(!l.some((x) => /Rekap|Link tamu|Pratinjau|Hubungi admin|Pengingat|Notifikasi/.test(x)), l.join(', '));
});

test('klien yang acaranya sudah selesai dapat menu ringkas + Pesan acara baru', async () => {
  await siapkan();
  await db.query(`insert into event_sessions (project_id, nama, mulai) values (1, 'Resepsi', now() - interval '5 days')`);
  await tanganiUpdate(deps, tekan('nav:baru', KLIEN));
  const l = label(terakhirKe(KLIEN));
  assert.ok(l.includes('🖼 Pesan acara baru'), l.join(', '));
  assert.ok(!l.includes('🔗 Link tamu'), 'menu pengelolaan acara lama tidak ditampilkan');
});

test('ketuk tombol menu: balon menu dihapus, balon foto hanya tombolnya dilepas', async () => {
  await siapkan();
  await tanganiUpdate(deps, tekan('menu:/status', TAMU));
  const hapus = dari('deleteMessage')[0];
  assert.equal(hapus.body.chat_id, TAMU);
  assert.equal(hapus.body.message_id, 55);

  panggilan = [];
  await tanganiUpdate(deps, tekan('menu:/status', TAMU, { photo: [{ file_id: 'x' }] }));
  assert.equal(dari('deleteMessage').length, 0, 'foto tidak ikut terhapus');
  assert.equal(dari('editMessageReplyMarkup')[0].body.message_id, 55);
});

test('bukti bayar: kartu foto ke admin, Lunas perlu konfirmasi, batal konfirmasi mengembalikan tombol', async () => {
  await siapkan();
  await tanganiUpdate(deps, teks(TAMU, '/pesan boarding-pass'));
  panggilan = [];
  await tanganiUpdate(deps, pesan(TAMU, { photo: [{ file_id: 'bukti-1' }] }));
  const kartu = dari('sendPhoto')[0];
  assert.equal(kartu.body.chat_id, ADMIN);
  const kode = String(kartu.body.caption).match(/NI-[A-Z0-9]{5}/)![0];

  panggilan = [];
  await tanganiUpdate(deps, tekan(`psn:l:${kode}`, ADMIN, { photo: [{ file_id: 'bukti-1' }] }));
  const konfirmasi = dari('editMessageReplyMarkup')[0];
  assert.deepEqual(data(konfirmasi), [`psn:L:${kode}`, `psn:k:${kode}`]);
  const [o1] = await db.query<{ status: string }>(`select status from orders where kode = $1`, [kode]);
  assert.equal(o1.status, 'menunggu_verifikasi', 'belum lunas sebelum konfirmasi');

  panggilan = [];
  await tanganiUpdate(deps, tekan(`psn:k:${kode}`, ADMIN, { photo: [{ file_id: 'bukti-1' }] }));
  assert.deepEqual(data(dari('editMessageReplyMarkup')[0]), [`psn:l:${kode}`, `psn:t:${kode}`]);
});

test('konfirmasi Lunas: order lunas, caption diedit tanpa tombol, klien dapat menu dan daftar perintah klien', async () => {
  await siapkan();
  const kode = await pesananTamuDenganBukti();
  await tanganiUpdate(deps, tekan(`psn:L:${kode}`, ADMIN, { photo: [{ file_id: 'bukti-1' }] }));
  const [o] = await db.query<{ status: string }>(`select status from orders where kode = $1`, [kode]);
  assert.equal(o.status, 'lunas');
  const edit = dari('editMessageCaption')[0];
  assert.match(String(edit.body.caption), /Ditandai lunas/);
  assert.deepEqual(edit.body.reply_markup?.inline_keyboard, []);
  const notif = terakhirKe(TAMU)!;
  assert.match(String(notif.body.text), /diterima ✅/);
  assert.ok(label(notif).includes('📊 Rekap'), 'klien langsung dapat menu klien');
  const cmd = dari('setMyCommands').find((p) => (p.body.scope as { chat_id: number }).chat_id === TAMU)!;
  assert.ok((cmd.body.commands as { command: string }[]).some((c) => c.command === 'rekap'));

  // ketukan ganda tidak menggandakan acara
  panggilan = [];
  await tanganiUpdate(deps, tekan(`psn:L:${kode}`, ADMIN, { photo: [{ file_id: 'bukti-1' }] }));
  assert.match(String(dari('editMessageCaption')[0].body.caption), /sudah lunas/);
  assert.equal((await db.query(`select 1 from projects where owner_tg_id = $1`, [TAMU])).length, 1);
});

test('tombol kartu dari selain admin diabaikan', async () => {
  await siapkan();
  const kode = await pesananTamuDenganBukti();
  const h = await tanganiUpdate(deps, tekan(`psn:L:${kode}`, TAMU));
  assert.equal(h.dibalas, false);
  const [o] = await db.query<{ status: string }>(`select status from orders where kode = $1`, [kode]);
  assert.equal(o.status, 'menunggu_verifikasi');
});

test('/pesanan: kartu per pesanan; Tolak pada kartu teks membatalkan dan memberi tahu pemesan', async () => {
  await siapkan();
  await tanganiUpdate(deps, teks(TAMU, '/pesan boarding-pass'));
  panggilan = [];
  await tanganiUpdate(deps, teks(ADMIN, '/pesanan'));
  assert.match(String(dari('sendMessage')[0].body.text), /Pesanan menunggu \(1\)/);
  const kartu = dari('sendMessage')[1];
  const kode = String(kartu.body.text).match(/NI-[A-Z0-9]{5}/)![0];
  assert.deepEqual(data(kartu), [`psn:l:${kode}`, `psn:t:${kode}`]);

  panggilan = [];
  await tanganiUpdate(deps, tekan(`psn:T:${kode}`, ADMIN, { text: 'kartu' }));
  const [o] = await db.query<{ status: string }>(`select status from orders where kode = $1`, [kode]);
  assert.equal(o.status, 'batal');
  assert.match(String(dari('editMessageText')[0].body.text), /Dibatalkan/);
  assert.match(String(terakhirKe(TAMU)!.body.text), /dibatalkan/);
});

test('/acara: admin melihat status dan tombol web_app ke /app/pilih/<id>; klien ditolak', async () => {
  await siapkan();
  await db.query(`insert into orders (tg_id, nama, kode, harga, project_id, status) values (${KLIEN}, 'Rani', 'NI-ACR01', 1000, 1, 'lunas')`);
  await tanganiUpdate(deps, teks(ADMIN, '📅 Acara aktif'));
  const m = terakhirKe(ADMIN)!;
  assert.match(String(m.body.text), /#1<\/b> NI-ACR01 · Rani &amp; Dimas/);
  assert.match(String(m.body.text), /menyiapkan/);
  const tombol = m.body.reply_markup!.inline_keyboard!.flat();
  assert.equal(tombol[0].web_app?.url, 'https://nusainvite.test/app/pilih/1');

  await tanganiUpdate(deps, teks(KLIEN, '/acara'));
  assert.match(String(terakhirKe(KLIEN)!.body.text), /hanya untuk admin/);
});

test('/notif: tombol ON/OFF mengubah pengaturan dan mengedit balon yang sama', async () => {
  await siapkan();
  await tanganiUpdate(deps, teks(KLIEN, '/notif'));
  assert.ok(data(terakhirKe(KLIEN)).includes('menu:/notif rekap off'));
  panggilan = [];
  await tanganiUpdate(deps, tekan('menu:/notif rekap off', KLIEN));
  const [p] = await db.query<{ notif: unknown }>(`select notif from projects where id = 1`);
  assert.deepEqual(p.notif, { rekap: false, rsvp: true });
  const edit = dari('editMessageText')[0];
  assert.equal(edit.body.message_id, 55);
  assert.ok(label(edit).includes('📊 Rekap harian: OFF'));
  assert.equal(dari('sendMessage').length, 0);
});

test('/hubungi: kotak balas terbuka, pesan berikutnya diteruskan ke admin', async () => {
  await siapkan();
  await tanganiUpdate(deps, teks(KLIEN, '💬 Hubungi admin'));
  const m = terakhirKe(KLIEN)!;
  assert.equal(m.body.reply_markup?.force_reply, true);
  panggilan = [];
  await tanganiUpdate(deps, pesan(KLIEN, { text: 'Jam akad diganti ya', reply_to_message: { message_id: 101 } }));
  assert.equal(dari('forwardMessage').length, 1);
  assert.equal(dari('forwardMessage')[0].body.chat_id, ADMIN);
});

test('/pratinjau mengikuti status: menyiapkan → menunggu (tombol Setuju) → disetujui → terbit', async () => {
  await siapkan();
  await tanganiUpdate(deps, teks(KLIEN, '/pratinjau'));
  assert.match(String(terakhirKe(KLIEN)!.body.text), /sedang menyiapkan pratinjau/);

  await kirimPratinjau({ db, botToken: 'tkn', appUrl: deps.appUrl, fetchImpl }, 1);
  panggilan = [];
  await tanganiUpdate(deps, teks(KLIEN, '👁 Pratinjau'));
  const cb = data(terakhirKe(KLIEN)).find((d) => d?.startsWith('setuju:'))!;
  assert.ok(cb);

  await setujui(db, { projectId: 1, tgId: KLIEN, hashAwal: (await hashDraft(db, 1))!.slice(0, 16) });
  await tanganiUpdate(deps, teks(KLIEN, '/pratinjau'));
  assert.match(String(terakhirKe(KLIEN)!.body.text), /sudah kamu setujui/);

  await db.query(`update projects set published_config = draft_config, published_at = now() where id = 1`);
  await tanganiUpdate(deps, teks(KLIEN, '/pratinjau'));
  assert.match(String(terakhirKe(KLIEN)!.body.text), /sudah terbit/);
  assert.ok(data(terakhirKe(KLIEN)).includes('menu:/link'));
});

test('daftar "/" per peran: klien dipasang, tamu dikembalikan ke bawaan', async () => {
  await siapkan();
  await tanganiUpdate(deps, teks(KLIEN, '/start'));
  const k = dari('setMyCommands').find((p) => (p.body.scope as { chat_id: number }).chat_id === KLIEN)!;
  assert.ok((k.body.commands as { command: string }[]).some((c) => c.command === 'pratinjau'));
  panggilan = [];
  await tanganiUpdate(deps, teks(TAMU, '/start'));
  assert.equal(dari('deleteMyCommands')[0].body.scope && (dari('deleteMyCommands')[0].body.scope as { chat_id: number }).chat_id, TAMU);
});

test('mode uji: tombol 🧪 di menu admin, berganti jadi Kembali ke admin saat mode klien', async () => {
  await siapkan();
  const uji: BotDeps = { ...deps, allowTestMode: true };
  await tanganiUpdate(uji, teks(ADMIN, '/menu'));
  assert.ok(label(dari('sendMessage')[0]).includes('🧪 Mode klien'));
  const cmd = dari('setMyCommands').at(-1)!;
  assert.equal((cmd.body.commands as { command: string }[])[0].command, 'modeklien');
  panggilan = [];
  await tanganiUpdate(uji, tekan('menu:/modeklien', ADMIN));
  assert.ok(label(terakhirKe(ADMIN)).includes('🧪 Kembali ke admin'));

  panggilan = [];
  await tanganiUpdate(deps, teks(ADMIN, '/menu'));
  assert.ok(!label(dari('sendMessage')[0]).some((l) => l.startsWith('🧪')), 'tanpa flag tidak ada tombol uji');
});

test('pesan ulang: ditolak selama acara berjalan, boleh setelah acara selesai, bukti foto tidak diteruskan sebagai relay', async () => {
  await siapkan();
  await db.query(`insert into orders (tg_id, nama, kode, harga, project_id, status) values (${KLIEN}, 'Rani', 'NI-LAMA1', 1000, 1, 'lunas')`);
  await db.query(`insert into event_sessions (project_id, nama, mulai) values (1, 'Akad', now() + interval '10 days')`);

  await tanganiUpdate(deps, teks(KLIEN, '/pesan boarding-pass'));
  assert.match(String(terakhirKe(KLIEN)!.body.text), /acara yang belum selesai/);
  panggilan = [];
  await tanganiUpdate(deps, teks(KLIEN, '/start'));
  assert.ok(!semuaLabelKe(KLIEN).includes('🖼 Pesan acara baru'));

  // acara lama sudah lewat
  await db.query(`update event_sessions set mulai = now() - interval '3 days' where project_id = 1`);
  panggilan = [];
  await tanganiUpdate(deps, teks(KLIEN, '/start'));
  assert.ok(semuaLabelKe(KLIEN).includes('🖼 Pesan acara baru'));

  await tanganiUpdate(deps, teks(KLIEN, '/pesan boarding-pass'));
  const [baru] = await db.query<{ kode: string }>(`select kode from orders where tg_id = $1 and status = 'menunggu_bayar'`, [KLIEN]);
  assert.ok(baru, 'pesanan kedua dibuat');
  panggilan = [];
  await tanganiUpdate(deps, teks(KLIEN, '/menu'));
  assert.ok(semuaLabelKe(KLIEN).includes('💳 Bayar'));

  panggilan = [];
  await tanganiUpdate(deps, pesan(KLIEN, { photo: [{ file_id: 'bukti-2' }] }));
  assert.equal(dari('forwardMessage').length, 0, 'foto bukti tidak dianggap pesan relay');
  assert.equal(dari('sendPhoto')[0].body.chat_id, ADMIN);

  await tanganiUpdate(deps, teks(ADMIN, `/lunas ${baru.kode}`));
  const [o] = await db.query<{ project_id: string }>(`select project_id::text from orders where kode = $1`, [baru.kode]);
  assert.notEqual(o.project_id, '1', 'pesanan kedua mendapat acara baru');
  panggilan = [];
  await tanganiUpdate(deps, teks(KLIEN, 'Data acara kedua'));
  const [r] = await db.query<{ project_id: string }>(`select project_id::text from relay_pesan order by id desc limit 1`);
  assert.equal(r.project_id, o.project_id, 'relay memakai acara terbaru');
});

test('pesan ulang paket yang sama menampilkan lagi cara bayar, tanpa pesanan ganda', async () => {
  await siapkan();
  await tanganiUpdate(deps, teks(TAMU, '/pesan boarding-pass'));
  await tanganiUpdate(deps, teks(TAMU, '/pesan boarding-pass'));
  assert.match(String(terakhirKe(TAMU)!.body.text), /Cara bayar/);
  assert.equal((await db.query(`select 1 from orders where tg_id = $1`, [TAMU])).length, 1);
});

test('calon klien: teks bebas diteruskan ke admin, balasan otomatis sekali saja', async () => {
  await siapkan();
  await tanganiUpdate(deps, teks(TAMU, 'halo, berapa harganya?'));
  assert.equal(dari('forwardMessage')[0]?.body.chat_id, ADMIN);
  assert.match(String(dari('sendMessage').find((p) => p.body.chat_id === ADMIN)!.body.text), /calon klien/);
  assert.match(String(terakhirKe(TAMU)!.body.text), /diteruskan ke admin/);
  panggilan = [];
  await tanganiUpdate(deps, teks(TAMU, 'halo?'));
  assert.equal(dari('forwardMessage').length, 1, 'tetap diteruskan');
  assert.equal(terakhirKe(TAMU), undefined, 'tidak membalas otomatis dua kali dalam 30 menit');
  // admin membalas dengan reply → disalin ke calon klien
  const [r] = await db.query<{ admin_msg_id: string }>(`select admin_msg_id::text from relay_pesan limit 1`);
  panggilan = [];
  await tanganiUpdate(deps, pesan(ADMIN, { text: 'Rp49.000 kak', reply_to_message: { message_id: Number(r.admin_msg_id) } }));
  assert.equal(dari('copyMessage')[0]?.body.chat_id, TAMU);
});

test('alur closing: kartu paket → ringkasan → pesan → instruksi bayar dengan QRIS & rekening mudah disalin', async () => {
  await siapkan();
  await tanganiUpdate(deps, teks(ADMIN, '/setbayar BCA 1234567890 a.n. Nusa'));
  await tanganiUpdate(deps, pesan(ADMIN, { photo: [{ file_id: 'qris-1' }], caption: '/setbayar' }));
  panggilan = [];
  await tanganiUpdate(deps, teks(TAMU, '/template'));
  assert.ok(semuaLabelKe(TAMU).includes('✅ Pilih ini'));
  await tanganiUpdate(deps, tekan('menu:/pilih boarding-pass', TAMU));
  assert.match(String(terakhirKe(TAMU)!.body.text), /Ringkasan pesanan/);
  assert.ok(data(terakhirKe(TAMU)).includes('menu:/pesan boarding-pass'));
  panggilan = [];
  await tanganiUpdate(deps, tekan('menu:/pesan boarding-pass', TAMU));
  assert.equal(dari('sendPhoto')[0]?.body.photo, 'qris-1');
  const instruksi = String(terakhirKe(TAMU)!.body.text);
  assert.match(instruksi, /<code>1234567890<\/code>/);
  assert.match(instruksi, /1×24 jam/);
  assert.ok(label(terakhirKe(TAMU)).includes('📷 Saya sudah transfer'));
});

test('ganti paket mengganti pesanan belum dibayar; batal sendiri perlu konfirmasi', async () => {
  await siapkan();
  await db.query(`insert into templates (kode, nama, harga) values ('premium', 'Premium', 99000) on conflict (kode) do update set aktif = true`);
  await tanganiUpdate(deps, teks(TAMU, '/pesan boarding-pass'));
  await tanganiUpdate(deps, teks(TAMU, '/pesan premium'));
  const rows = await db.query<{ status: string; harga: number }>(`select status, harga from orders where tg_id = $1 order by id`, [TAMU]);
  assert.deepEqual(rows.map((r) => r.status), ['batal', 'menunggu_bayar']);
  assert.equal(rows[1].harga, 99000);

  await tanganiUpdate(deps, tekan('menu:/batal', TAMU));
  assert.ok(data(terakhirKe(TAMU)).includes('menu:/batal ya'));
  assert.equal((await db.query(`select 1 from orders where tg_id = $1 and status = 'menunggu_bayar'`, [TAMU])).length, 1, 'belum batal');
  await tanganiUpdate(deps, tekan('menu:/batal ya', TAMU));
  assert.equal((await db.query(`select 1 from orders where tg_id = $1 and status = 'menunggu_bayar'`, [TAMU])).length, 0);
  await db.query(`update templates set aktif = false where kode = 'premium'`);
});

test('tolak bukti dengan alasan: pesanan kembali menunggu bayar, pemesan dapat alasan + tombol kirim ulang', async () => {
  await siapkan();
  const kode = await pesananTamuDenganBukti();
  await tanganiUpdate(deps, tekan(`psn:t:${kode}`, ADMIN, { photo: [{ file_id: 'bukti-1' }] }));
  assert.ok(data(dari('editMessageReplyMarkup')[0]).includes(`psn:r1:${kode}`));
  panggilan = [];
  await tanganiUpdate(deps, tekan(`psn:r1:${kode}`, ADMIN, { photo: [{ file_id: 'bukti-1' }] }));
  const [o] = await db.query<{ status: string; bukti_file_id: string | null }>(`select status, bukti_file_id from orders where kode = $1`, [kode]);
  assert.equal(o.status, 'menunggu_bayar');
  assert.equal(o.bukti_file_id, null);
  const ke = terakhirKe(TAMU)!;
  assert.match(String(ke.body.text), /nominal transfer belum sesuai/);
  assert.ok(label(ke).includes('📷 Kirim ulang bukti'));
});
