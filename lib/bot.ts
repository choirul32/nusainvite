import type { Db } from './db';
import { cariAnggota } from './anggota.ts';
import { tgAdmin } from './admin.ts';
import { ringkasan } from './dashboard.ts';
import { ambilAcara } from './acara.ts';
import { ambilOpsi, setOpsi, jadikanTeks, type OpsiNotif } from './opsi-notif.ts';
import { tamuBelumJawab, teksPengingat } from './pengingat.ts';
import { kirimPesan, jawabCallback, editPesan, panggilBot } from './telegram-api.ts';
import { menuUtama, submenu, judulSubmenu, GRUP, HAPUS_KEYBOARD, MENU_KECIL, perintahDariMenu, type PeranMenu } from './menu.ts';
import { setujui, mintaRevisi, statusPersetujuan, hashDraft, pastikanTokenPratinjau, isiPratinjau } from './persetujuan.ts';
import { teruskanKeAdmin, balasAdmin } from './relay.ts';
import { kirimLinkTamu } from './link-tamu.ts';
import { tautanTamu } from './tautan-tamu.ts';
import { modeKlienAktif, setModeKlien, adaPetaRelay, hapusDataUji } from './mode-uji.ts';
import { pasangPerintahChat } from './perintah-bot.ts';
import { tukarKodeKlien } from './tautan-klien.ts';
import { daftarAcaraAktif, teksAcaraAktif, tombolAcaraAktif } from './acara-aktif.ts';
import {
  sudahLunas, punyaAcaraBerjalan, daftarTemplate, buatPesanan, pesananAktif, cariPesanan, pesananMenunggu, simpanBukti, tandaiLunas, tandaiBatal,
  cariTemplate, tolakBukti, batalOlehPemesan,
  type Pesanan,
} from './pesanan.ts';
import {
  T, kb, KB_SAMBUTAN, KB_BAYAR, KB_DITOLAK, KB_DIBATALKAN, ALASAN_TOLAK, BANTUAN_TAMU, TEKS_MINTA_BUKTI, TEKS_TANYA, TEKS_DITERUSKAN,
  teksSambutan, teksStatus, kbStatus, teksKartuPaket, kbKartuPaket, teksRingkasan, kbRingkasan, teksInstruksiBayar,
  teksBuktiDiterima, teksBuktiDitolak, teksDibatalkan, teksLunas, infoBayar, simpanPengaturan,
} from './jualan.ts';

export type Update = {
  update_id: number;
  callback_query?: {
    id: string;
    data?: string;
    from: { id: number; first_name?: string };
    message?: { message_id: number; chat: { id: number }; photo?: { file_id: string }[]; text?: string; caption?: string };
  };
  message?: {
    message_id: number;
    chat: { id: number };
    from?: { id: number; first_name?: string };
    text?: string;
    photo?: { file_id: string }[];
    document?: { file_id: string };
    caption?: string;
    reply_to_message?: { message_id: number };
    video?: { file_id: string };
    voice?: { file_id: string };
  };
};

export type BotDeps = {
  db: Db;
  appUrl: string;
  botToken: string;
  fetchImpl?: typeof fetch;
  adminTgId?: number;
  paymentInfo?: string;
  /* ALLOW_TEST_MODE=1: izinkan /modeklien dan /modeadmin untuk admin. */
  allowTestMode?: boolean;
};

const esc = (s: unknown) => String(s ?? '').replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c] as string));
const rupiah = (n: number) => `Rp${n.toLocaleString('id-ID')}`;


/* Peran pengirim untuk menu dan teks. Admin dari env, sisanya dari tabel members. */
export async function peranBot(deps: BotDeps, tgId: number): Promise<PeranMenu> {
  if (deps.adminTgId !== undefined && tgId === deps.adminTgId && !(await modeKlienAktif(deps, tgId))) return 'admin';
  const a = await cariAnggota(deps.db, tgId).catch(() => null);
  if (!a) return 'tamu';
  return a.peran === 'petugas' ? 'petugas' : 'klien';
}

/* Info mode uji hanya untuk admin asli saat ALLOW_TEST_MODE=1. */
async function infoUji(deps: BotDeps, tgId: number): Promise<{ modeKlien: boolean } | undefined> {
  if (!deps.allowTestMode || deps.adminTgId === undefined || tgId !== deps.adminTgId) return undefined;
  return { modeKlien: await modeKlienAktif(deps, tgId) };
}

/* Menu utama sesuai peran dan keadaan: tombol Bayar untuk tamu yang belum lunas, tombol mode uji. */
async function menuUntuk(deps: BotDeps, tgId: number) {
  const peran = await peranBot(deps, tgId);
  const uji = await infoUji(deps, tgId);
  let bayar = false;
  let pesanLagi = false;
  if (peran === 'tamu' || peran === 'klien') {
    bayar = await adaPesananMenunggu(deps, tgId);
    if (peran === 'klien' && !bayar) pesanLagi = !(await punyaAcaraBerjalan(deps.db, tgId).catch(() => true));
  }
  return menuUtama(peran, { bayar, pesanLagi, uji: uji ? (uji.modeKlien ? 'keAdmin' : 'keKlien') : undefined });
}

async function adaPesananMenunggu(deps: BotDeps, tgId: number): Promise<boolean> {
  const o = await pesananAktif(deps.db, tgId).catch(() => null);
  return Boolean(o && (o.status === 'menunggu_bayar' || o.status === 'menunggu_verifikasi'));
}

/* Daftar perintah "/" di chat ini mengikuti peran terkini. Gagal pun tidak mengganggu balasan. */
export async function sinkronPerintah(deps: BotDeps, tgId: number): Promise<void> {
  const peran = await peranBot(deps, tgId).catch(() => 'tamu' as const);
  await pasangPerintahChat(deps.botToken, tgId, peran, await infoUji(deps, tgId), { fetchImpl: deps.fetchImpl }).catch(() => false);
}

/* keyboard: undefined = tombol kecil "« Menu"; 'menu' = menu utama penuh; null = tanpa tombol. */
async function kirim(deps: BotDeps, chatId: number, text: string, keyboard?: unknown) {
  const bawah = keyboard === 'menu' ? await menuUntuk(deps, chatId) : keyboard === undefined ? MENU_KECIL : keyboard;
  return kirimPesan(deps.botToken, { chat_id: chatId, text, parse_mode: 'HTML', ...(bawah ? { reply_markup: bawah } : {}) }, {
    fetchImpl: deps.fetchImpl,
  });
}

/* Foto + caption (file_id atau URL). Gagal (mis. file_id basi) → kirim teks saja. */
async function kirimFoto(deps: BotDeps, chatId: number, foto: string, caption: string, keyboard?: unknown) {
  const h = await panggilBot(deps.botToken, 'sendPhoto', {
    chat_id: chatId, photo: foto, caption, parse_mode: 'HTML', ...(keyboard ? { reply_markup: keyboard } : {}),
  }, { fetchImpl: deps.fetchImpl });
  if (!h?.ok) await kirim(deps, chatId, caption, keyboard ?? null);
}

/* Instruksi bayar: gambar QRIS dulu (kalau ada), lalu teks rekening + tombol. */
async function kirimInstruksiBayar(deps: BotDeps, chatId: number, o: Pesanan, baru: boolean) {
  const info = await infoBayar(deps.db, deps.paymentInfo);
  if (info.qris) await kirimFoto(deps, chatId, info.qris, `QRIS · bayar <b>${rupiah(o.harga)}</b>`);
  await kirim(deps, chatId, teksInstruksiBayar(o, info, baru), KB_BAYAR);
}

const BANTUAN: Record<PeranMenu, string> = {
  klien: [
    '<b>Perintah Nusainvite</b>',
    '/rekap — angka RSVP dan check-in',
    '/link — tautan undangan tamu',
    '/pratinjau — lihat pratinjau dan setujui',
    '/hubungi — kirim pesan ke admin',
    '/pengingat — teks siap kirim untuk tamu yang belum jawab',
    '/notif — atur notifikasi',
    '/status — status pesanan',
    '/menu — tampilkan menu tombol',
    '',
    'Data acara, foto, dan daftar tamu dikirim saja sebagai pesan biasa di chat ini. Admin yang menyiapkan undanganmu.',
  ].join('\n'),
  admin: [
    '<b>Perintah admin</b>',
    '/pesanan — pesanan menunggu, dengan tombol Lunas/Tolak',
    '/acara — acara aktif dan tautan ke dashboard',
    '/lunas NI-XXXXX — tandai lunas',
    '/tolak NI-XXXXX — batalkan pesanan',
    '/masuk — tautan masuk dashboard web',
    '/setbayar teks rekening — atur info bayar; kirim foto QRIS dengan caption /setbayar',
    '/setpaket — atur contoh (demo), poin, dan foto tiap paket',
    '',
    'Balas (reply) pesan terusan klien untuk menjawabnya.',
  ].join('\n'),
  petugas: [
    '<b>Perintah petugas</b>',
    '/masuk — kode masuk halaman check-in',
    '/bantuan — pesan ini',
  ].join('\n'),
  tamu: BANTUAN_TAMU,
};

const DIKERJAKAN_ADMIN = 'Bagian ini dikerjakan admin. Kirim pesan biasa di chat ini untuk minta perubahan.';
/* Ejaan lain untuk perintah mode uji. */
const ALIAS: Record<string, string> = {
  '/modeclient': '/modeklien', '/mode_klien': '/modeklien', '/mode_client': '/modeklien', '/klien': '/modeklien',
  '/mode_admin': '/modeadmin', '/reset_uji': '/resetuji', '/hapusuji': '/resetuji',
};
const PERINTAH_ADMIN_SAJA = ['/buat', '/sesi', '/tamu', '/terbit', '/tema', '/petugas', '/masuk'];

/* Notifikasi ke semua admin: admin utama (env) + akun dashboard yang punya tg_id. */
async function daftarAdmin(deps: BotDeps): Promise<number[]> {
  const ids = new Set<number>();
  if (deps.adminTgId !== undefined) ids.add(deps.adminTgId);
  for (const id of await tgAdmin(deps.db)) ids.add(id);
  return [...ids];
}

async function keAdmin(deps: BotDeps, teks: string, kb?: unknown) {
  for (const id of await daftarAdmin(deps)) await kirim(deps, id, teks, kb as never ?? null);
}

/* ---------- Kartu pesanan untuk admin: foto bukti/teks + tombol Lunas/Tolak ---------- */

const LABEL_STATUS: Record<string, string> = {
  menunggu_bayar: 'menunggu bayar', menunggu_verifikasi: 'menunggu verifikasi', lunas: 'lunas', batal: 'batal',
};

function teksKartu(o: Pesanan, catatan?: string): string {
  return `🧾 <b>${esc(o.kode)}</b> · ${esc(o.templateNama || '-')} · ${rupiah(o.harga)}\n` +
    `Status: ${esc(LABEL_STATUS[o.status] || o.status)}${o.buktiFileId ? ' · bukti ✓' : ' · belum ada bukti'}` +
    (catatan ? `\n\n${catatan}` : '');
}

const tombolKartu = (kode: string) => ({
  inline_keyboard: [[
    { text: '✅ Lunas', callback_data: `psn:l:${kode}` },
    { text: '❌ Tolak', callback_data: `psn:t:${kode}` },
  ]],
});

async function kirimKartu(deps: BotDeps, chatId: number, o: Pesanan) {
  const opsi = { fetchImpl: deps.fetchImpl };
  const kb = o.status === 'lunas' || o.status === 'batal' ? undefined : tombolKartu(o.kode);
  if (o.buktiFileId) {
    const h = await panggilBot(deps.botToken, 'sendPhoto', {
      chat_id: chatId, photo: o.buktiFileId, caption: teksKartu(o), parse_mode: 'HTML', ...(kb ? { reply_markup: kb } : {}),
    }, opsi);
    if (h?.ok) return;
  }
  await kirim(deps, chatId, teksKartu(o), kb ?? null);
}

/* Ubah kartu yang ditekan: foto → editMessageCaption, teks → editMessageText. */
async function ubahKartu(deps: BotDeps, chatId: number, pesanId: number, foto: boolean, teks: string, kb?: unknown) {
  if (!pesanId) { await kirim(deps, chatId, teks, kb ?? null); return; }
  if (foto) {
    await panggilBot(deps.botToken, 'editMessageCaption', {
      chat_id: chatId, message_id: pesanId, caption: teks, parse_mode: 'HTML', reply_markup: kb ?? { inline_keyboard: [] },
    }, { fetchImpl: deps.fetchImpl });
    return;
  }
  const h = await editPesan(deps.botToken, chatId, pesanId, teks, kb ?? { inline_keyboard: [] }, { fetchImpl: deps.fetchImpl });
  if (h === 'gagal') await kirim(deps, chatId, teks, kb ?? null);
}

export async function kabariKlienLunas(deps: BotDeps, kode: string, klienTgId: number) {
  await kirim(deps, klienTgId, teksLunas(kode.toUpperCase()), 'menu');
  await sinkronPerintah(deps, klienTgId);
}

export async function kabariPemesanBatal(deps: BotDeps, kode: string) {
  const o = await cariPesanan(deps.db, kode);
  if (o?.tgId) await kirim(deps, Number(o.tgId), teksDibatalkan(o.kode), KB_DIBATALKAN);
}

/* Lunas/Tolak dari dashboard web: hasil dan pemberitahuan sama dengan tombol di bot. */
export async function prosesPesananAdmin(
  deps: BotDeps, aksi: 'lunas' | 'tolak', kode: string, aktorTgId: number,
): Promise<{ ok: boolean; pesan: string }> {
  if (aksi === 'lunas') {
    const h = await tandaiLunas(deps.db, kode, aktorTgId);
    if (!h.ok) return { ok: false, pesan: `${kode}: ${h.alasan}` };
    await kabariKlienLunas(deps, kode, h.klienTgId).catch(() => undefined);
    return { ok: true, pesan: `${kode.toUpperCase()} ditandai lunas. Klien sudah diberi tahu.` };
  }
  const o = await cariPesanan(deps.db, kode);
  if (o?.status === 'lunas') return { ok: false, pesan: `${kode}: sudah lunas, tidak bisa ditolak` };
  const h = await tandaiBatal(deps.db, kode, aktorTgId);
  if (!h.ok) return { ok: false, pesan: `${kode}: ${h.alasan}` };
  await kabariPemesanBatal(deps, kode).catch(() => undefined);
  return { ok: true, pesan: `${kode.toUpperCase()} dibatalkan. Pemesan sudah diberi tahu.` };
}

/* ---------- Notifikasi klien: tombol ON/OFF ---------- */

function tombolNotif(o: OpsiNotif) {
  return {
    inline_keyboard: [
      [{ text: `📊 Rekap harian: ${o.rekap ? 'ON' : 'OFF'}`, callback_data: `menu:/notif rekap ${o.rekap ? 'off' : 'on'}` }],
      [{ text: `🔔 RSVP baru: ${o.rsvp ? 'ON' : 'OFF'}`, callback_data: `menu:/notif rsvp ${o.rsvp ? 'off' : 'on'}` }],
      [{ text: '« Menu', callback_data: 'nav:baru' }],
    ],
  };
}
const teksNotif = (o: OpsiNotif, awal = '<b>Notifikasi acara ini</b>') =>
  `${awal}\n${jadikanTeks(o)}\n\nKetuk tombol untuk menyalakan atau mematikan.`;

/* Acara milik klien (anggota peran klien/pemilik), bukan acara tempat dia petugas. */
async function proyekKlien(deps: BotDeps, tgId: number): Promise<number | null> {
  const [m] = await deps.db.query<{ project_id: string }>(
    `select project_id::text from members where tg_id = $1 and peran in ('klien','pemilik') order by project_id desc limit 1`,
    [tgId],
  );
  return m ? Number(m.project_id) : null;
}

/* Proses satu update. Mengembalikan {dibalas} supaya tes bisa memastikan
   update ganda tidak dibalas dua kali. */
export async function tanganiUpdate(deps: BotDeps, update: Update): Promise<{ dibalas: boolean; alasan?: string }> {
  let pesan = update.message;
  /* Diisi bila perintah datang dari tombol inline, supaya hasil bisa mengedit balon itu. */
  let dariTombol: { chatId: number; pesanId: number } | null = null;

  /* Tombol inline mengirim callback_query, bukan message: jawab dulu lalu olah
     sebagai perintah biasa (menu:<perintah>). */
  if (!pesan && update.callback_query) {
    const cb = update.callback_query;
    const data = (cb.data || '').trim();
    const chatId = cb.message?.chat?.id ?? cb.from.id;
    await jawabCallback(deps.botToken, cb.id, {}, { fetchImpl: deps.fetchImpl });

    const pesanId = cb.message?.message_id ?? 0;

    /* Tukar isi balon yang sama; kirim baru hanya bila edit ditolak Telegram. */
    const gantiMenu = async (teks: string, kb: unknown) => {
      const hasil = await editPesan(deps.botToken, chatId, pesanId, teks, kb, { fetchImpl: deps.fetchImpl });
      if (hasil === 'gagal') await kirim(deps, chatId, teks, kb);
    };

    /* "« Menu" di bawah balasan: menu sebagai pesan baru, hasil sebelumnya tetap terbaca. */
    if (data === 'nav:baru') {
      await kirim(deps, chatId, '<b>Menu Nusainvite</b>\nPilih salah satu:', 'menu');
      return { dibalas: true };
    }

    if (data === 'nav:utama' || data === 'noop') {
      await gantiMenu('<b>Menu Nusainvite</b>\nPilih kategori:', await menuUntuk(deps, cb.from.id));
      return { dibalas: true };
    }

    if (data.startsWith('nav:')) {
      const grupId = data.slice(4);
      if (GRUP[grupId]) {
        await gantiMenu(`${judulSubmenu(grupId)}\nPilih salah satu:`, submenu(grupId));
        return { dibalas: true };
      }
      await gantiMenu('<b>Menu Nusainvite</b>', await menuUntuk(deps, cb.from.id));
      return { dibalas: true };
    }

    /* Kartu pesanan admin: psn:l (minta konfirmasi lunas), psn:t (pilih alasan tolak),
       psn:L (lunas), psn:r1..r3 (tolak bukti + alasan), psn:T (batalkan pesanan), psn:k (kembali). */
    const mPsn = /^psn:([lLtTk]|r[1-9]):(NI-[A-Z0-9]{5})$/.exec(data);
    if (mPsn) {
      if (deps.adminTgId === undefined || cb.from.id !== deps.adminTgId) return { dibalas: false, alasan: 'bukan admin' };
      const [, aksi, kode] = mPsn;
      const foto = Boolean(cb.message?.photo?.length);
      const opsi = { fetchImpl: deps.fetchImpl };
      const gantiTombol = (kb: unknown) =>
        panggilBot(deps.botToken, 'editMessageReplyMarkup', { chat_id: chatId, message_id: pesanId, reply_markup: kb }, opsi);

      if (aksi === 'l') {
        await gantiTombol({
          inline_keyboard: [[
            { text: `✅ Ya, tandai lunas ${kode}`, callback_data: `psn:L:${kode}` },
            { text: '« Batal', callback_data: `psn:k:${kode}` },
          ]],
        });
        return { dibalas: true };
      }
      if (aksi === 't') {
        // Tolak bukti wajib beralasan; pemesan bisa kirim ulang. Batalkan = pesanan ditutup.
        await gantiTombol({
          inline_keyboard: [
            ...Object.entries(ALASAN_TOLAK).map(([k, a]) => [{ text: `↩️ ${a}`, callback_data: `psn:${k}:${kode}` }]),
            [{ text: `🗑 Batalkan pesanan ${kode}`, callback_data: `psn:T:${kode}` }],
            [{ text: '« Kembali', callback_data: `psn:k:${kode}` }],
          ],
        });
        return { dibalas: true };
      }
      if (ALASAN_TOLAK[aksi]) {
        const alasan = ALASAN_TOLAK[aksi];
        const h = await tolakBukti(deps.db, kode, cb.from.id, alasan);
        const o = await cariPesanan(deps.db, kode);
        const teks = o ? teksKartu(o, h.ok ? `↩️ <b>Bukti ditolak:</b> ${esc(alasan)}. Pemesan diminta kirim ulang.` : `⚠️ ${esc(h.alasan)}`)
          : `⚠️ ${esc(kode)}: pesanan tidak ditemukan`;
        await ubahKartu(deps, chatId, pesanId, foto, teks);
        if (h.ok && h.tgId) await kirim(deps, h.tgId, teksBuktiDitolak(kode, alasan), KB_DITOLAK);
        return { dibalas: true };
      }
      if (aksi === 'k') {
        await gantiTombol(tombolKartu(kode));
        return { dibalas: true };
      }
      if (aksi === 'L') {
        const h = await tandaiLunas(deps.db, kode, cb.from.id);
        const o = await cariPesanan(deps.db, kode);
        const teks = o ? teksKartu(o, h.ok ? '✅ <b>Ditandai lunas.</b> Klien sudah diberi tahu.' : `⚠️ ${esc(h.alasan)}`) : `⚠️ ${esc(kode)}: pesanan tidak ditemukan`;
        await ubahKartu(deps, chatId, pesanId, foto, teks);
        if (h.ok) await kabariKlienLunas(deps, kode, h.klienTgId);
        return { dibalas: true };
      }
      const h = await tandaiBatal(deps.db, kode, cb.from.id);
      const o = await cariPesanan(deps.db, kode);
      const teks = o ? teksKartu(o, h.ok ? '❌ <b>Dibatalkan.</b> Pemesan sudah diberi tahu.' : `⚠️ ${esc(h.alasan)}`) : `⚠️ ${esc(kode)}: pesanan tidak ditemukan`;
      await ubahKartu(deps, chatId, pesanId, foto, teks);
      if (h.ok) await kabariPemesanBatal(deps, kode);
      return { dibalas: true };
    }

    /* Persetujuan pratinjau dari klien: setuju:<pid>:<hash16> atau revisi:<pid>. */
    const mSetuju = /^setuju:(\d+):([0-9a-f]{16})$/.exec(data);
    const mRevisi = /^revisi:(\d+)$/.exec(data);
    if (mSetuju || mRevisi) {
      const pid = Number((mSetuju || mRevisi)![1]);
      const h = mSetuju
        ? await setujui(deps.db, { projectId: pid, tgId: cb.from.id, hashAwal: mSetuju[2] })
        : await mintaRevisi(deps.db, { projectId: pid, tgId: cb.from.id });
      if (!h.ok) {
        await kirim(deps, chatId, esc(h.alasan));
        return { dibalas: true };
      }
      const [pr] = await deps.db.query<{ kode: string | null }>(
        `select (select o.kode from orders o where o.project_id = $1 order by o.dibuat_pada desc limit 1) as kode`, [pid],
      ).catch(() => [] as { kode: string | null }[]);
      const acara = await ambilAcara(deps.db, pid).catch(() => null);
      const label = [pr?.kode, acara ? `${acara.draft.nama1} & ${acara.draft.nama2}` : ''].filter(Boolean).join(' / ');
      if (mSetuju) {
        await kirim(deps, chatId, 'Terima kasih! Undangan akan diterbitkan admin.', 'menu');
        await keAdmin(deps, `Klien menyetujui pratinjau acara #${pid} (${esc(label)}).`);
      } else {
        await kirim(deps, chatId, 'Tulis bagian yang perlu diubah di chat ini.');
        await keAdmin(deps, `Klien meminta revisi pratinjau acara #${pid} (${esc(label)}).`);
      }
      return { dibalas: true };
    }

    if (data.startsWith('menu:')) {
      dariTombol = { chatId, pesanId };
      /* Balon menu dihapus begitu tombolnya dipakai: hasil perintah tampil di balon baru,
         menu lama tidak menumpuk di chat. Pesan teks biasa dihapus; kartu berfoto
         hanya tombolnya yang dilepas supaya gambarnya tidak ikut hilang. */
      const opsiHapus = { fetchImpl: deps.fetchImpl };
      if (cb.message?.photo?.length || cb.message?.caption) {
        await panggilBot(deps.botToken, 'editMessageReplyMarkup', { chat_id: chatId, message_id: pesanId, reply_markup: { inline_keyboard: [] } }, opsiHapus);
      } else {
        await panggilBot(deps.botToken, 'deleteMessage', { chat_id: chatId, message_id: pesanId }, opsiHapus);
      }
      pesan = {
        message_id: cb.message?.message_id ?? 0,
        chat: { id: chatId },
        from: cb.from,
        text: data.slice(5),
      };
    } else {
      return { dibalas: false, alasan: 'callback tidak dikenal' };
    }
  }

  if (!pesan?.from) return { dibalas: false, alasan: 'bukan pesan' };

  // idempotensi: update_id unik; kalau sudah ada, jangan diproses lagi.
  const [baru] = await deps.db.query<{ update_id: string }>(
    `insert into bot_updates (update_id) values ($1) on conflict (update_id) do nothing returning update_id::text`,
    [update.update_id],
  );
  if (!baru) return { dibalas: false, alasan: 'update ganda' };

  /* Relay admin <-> klien. Perintah (teks diawali '/', atau tombol menu) tidak ikut. */
  const teksMentah = (pesan.text || '').trim();
  const adalahPerintah = (perintahDariMenu(teksMentah) ?? teksMentah).startsWith('/');
  const asliAdmin = deps.adminTgId !== undefined && pesan.from.id === deps.adminTgId;
  const modeKlien = asliAdmin && await modeKlienAktif(deps, pesan.from.id);
  if (!adalahPerintah) {
    const balasanRelay = asliAdmin && pesan.reply_to_message
      && (!modeKlien || await adaPetaRelay(deps.db, pesan.reply_to_message.message_id));
    if (balasanRelay) {
      await balasAdmin(deps, pesan);
      return { dibalas: true };
    }
    const fotoBukti = Boolean(pesan.photo?.length) && await adaPesananMenunggu(deps, pesan.from.id);
    const peranPengirim = (!asliAdmin || modeKlien) && !fotoBukti ? await peranBot(deps, pesan.from.id) : null;
    if (peranPengirim === 'tamu') {
      // Calon klien menulis bebas ("halo", "berapa harganya", foto tanpa pesanan): teruskan ke admin.
      const adaIsi = Boolean(pesan.text || pesan.photo?.length || pesan.document || pesan.video || pesan.voice);
      if (adaIsi) {
        // Balasan otomatis paling sering sekali per 30 menit supaya tidak berisik.
        const [baruSaja] = await deps.db.query<{ ada: number }>(
          `select 1 as ada from relay_pesan where klien_tg_id = $1 and dibuat_pada > now() - interval '30 minutes' limit 1`,
          [pesan.from.id],
        );
        const o = await pesananAktif(deps.db, pesan.from.id).catch(() => null);
        const ok = await teruskanKeAdmin(deps, pesan, {
          projectId: null, kode: o && o.status !== 'batal' ? o.kode : null, nama: pesan.from.first_name || String(pesan.from.id),
        });
        if (!ok) {
          await kirim(deps, pesan.chat.id, 'Pesan belum bisa diteruskan ke admin. Coba lagi sebentar lagi.', KB_SAMBUTAN);
        } else if (!baruSaja) {
          await kirim(deps, pesan.chat.id, TEKS_DITERUSKAN, kb([T.contoh, T.paket]));
        }
        return { dibalas: true };
      }
    }
    if (peranPengirim === 'klien') {
      const pid = await proyekKlien(deps, pesan.from.id);
      if (pid !== null && await sudahLunas(deps.db, pid)) {
        const adaIsi = Boolean(pesan.text || pesan.photo?.length || pesan.document || pesan.video || pesan.voice);
        if (adaIsi) {
          const [o] = await deps.db.query<{ kode: string | null }>(
            `select kode from orders where project_id = $1 order by dibuat_pada desc limit 1`, [pid],
          );
          const acara = await ambilAcara(deps.db, pid).catch(() => null);
          const namaAcara = acara?.draft?.nama1 || acara?.draft?.nama2
            ? [acara.draft.nama1, acara.draft.nama2].filter(Boolean).join(' & ') : (pesan.from.first_name || '');
          const ok = await teruskanKeAdmin(deps, pesan, { projectId: pid, kode: o?.kode, nama: namaAcara });
          await kirim(deps, pesan.chat.id, ok
            ? 'Pesan diteruskan ke admin ✅'
            : 'Pesan belum bisa diteruskan ke admin. Coba lagi sebentar lagi.');
          return { dibalas: true };
        }
      }
    }
  }

  // Admin mengatur QRIS / foto paket: foto dengan caption /setbayar atau /setpaket <kode>.
  const caption = (pesan.caption || '').trim();
  if (pesan.photo?.length && asliAdmin && /^\/set(bayar|paket)\b/i.test(caption)) {
    const fileId = pesan.photo[pesan.photo.length - 1].file_id;
    if (/^\/setbayar/i.test(caption)) {
      await simpanPengaturan(deps.db, 'bayar_qris', fileId);
      const teksBaru = caption.replace(/^\/setbayar\s*/i, '').trim();
      if (teksBaru) await simpanPengaturan(deps.db, 'bayar_teks', teksBaru);
      await kirim(deps, pesan.chat.id, 'QRIS disimpan ✅' + (teksBaru ? ' Teks rekening juga diperbarui.' : '') + '\nCek dengan <code>/setbayar</code>.');
      return { dibalas: true };
    }
    const kodeT = caption.split(/\s+/)[1]?.toLowerCase() || '';
    const [t] = await deps.db.query<{ kode: string }>(`update templates set gambar_url = $2 where kode = $1 returning kode`, [kodeT, fileId]);
    await kirim(deps, pesan.chat.id, t ? `Foto paket <b>${esc(t.kode)}</b> disimpan ✅` : 'Format caption: <code>/setpaket kode-paket</code>');
    return { dibalas: true };
  }

  // Bukti transfer berupa foto: simpan ke pesanan yang masih menunggu bayar (dicari lewat tg_id).
  if (pesan.photo?.length) {
    const o = await pesananAktif(deps.db, pesan.from.id);
    if (!o) return { dibalas: false, alasan: 'tidak ada pesanan' };
    if (o.status === 'lunas') {
      await kirim(deps, pesan.chat.id, 'Pesanan kamu sudah lunas ✅');
      return { dibalas: true };
    }
    const h = await simpanBukti(deps.db, o.kode, pesan.photo[pesan.photo.length - 1].file_id);
    await kirim(deps, pesan.chat.id, h.ok ? teksBuktiDiterima(o.kode) : `Gagal menyimpan bukti: ${esc(h.alasan)}`,
      h.ok ? kb([T.tanya, T.menu]) : undefined);
    if (h.ok) {
      const terbaru = await cariPesanan(deps.db, o.kode);
      if (terbaru) for (const id of await daftarAdmin(deps)) await kirimKartu(deps, id, terbaru);
    }
    return { dibalas: true };
  }

  if (!pesan.text) return { dibalas: false, alasan: 'bukan pesan teks' };
  const teks = pesan.text.trim();
  const teksPerintah = perintahDariMenu(teks) ?? teks;
  if (!teksPerintah.startsWith('/')) return { dibalas: false, alasan: 'bukan perintah' };
  const [perintahMentah, ...sisa] = teksPerintah.split(/\s+/);
  let perintahDasar = perintahMentah.split('@')[0].toLowerCase();
  /* Katalog publik memakai deep link /start pesan-<kode> supaya calon klien
     langsung melihat kartu paket yang dia klik di web. */
  if (perintahDasar === '/start' && /^pesan-[a-z0-9-]{2,32}$/.test((sisa[0] || '').toLowerCase())) {
    sisa[0] = (sisa[0] as string).slice(6);
    perintahDasar = '/template';
  }
  const perintah = ALIAS[perintahDasar] ?? perintahDasar;
  const argumen = sisa.join(' ').trim();
  const peran = await peranBot(deps, pesan.from.id);
  const nama = pesan.from.first_name;

  if (perintah === '/modeklien' || perintah === '/modeadmin') {
    // Mode uji: di produksi (tanpa ALLOW_TEST_MODE=1) dan untuk selain admin, diabaikan.
    if (!deps.allowTestMode || !asliAdmin) return { dibalas: false, alasan: 'mode uji mati' };
    const aktif = perintah === '/modeklien';
    await setModeKlien(deps, pesan.from.id, aktif);
    const peranBaru = await peranBot(deps, pesan.from.id);
    await kirim(deps, pesan.chat.id, aktif
      ? '🧪 <b>Mode klien aktif.</b>\n' +
        `Pesanmu sekarang diperlakukan sebagai <b>${peranBaru}</b>. Pesan terusan untuk admin tetap masuk ke chat ini; ` +
        'reply pesan terusan itu untuk menjawab sebagai admin.\n' +
        '<code>/pesanan</code>, <code>/lunas</code>, <code>/tolak</code> tetap bisa dipakai.\n' +
        'Kembali: <code>/modeadmin</code>'
      : 'Mode admin aktif kembali.', 'menu');
    await sinkronPerintah(deps, pesan.from.id);
    return { dibalas: true };
  }

  if (perintah === '/resetuji') {
    // Mode uji saja: hapus acara + pesanan uji milik akun admin supaya bisa pesan ulang.
    // Mode klien dipertahankan: /resetuji membersihkan data, bukan mengganti peran.
    if (!deps.allowTestMode || !asliAdmin) return { dibalas: false, alasan: 'mode uji mati' };
    const h = await hapusDataUji(deps.db, pesan.from.id);
    const bagian = [
      `${h.acara} acara`,
      `${h.pesanan} pesanan`,
      ...(h.keanggotaan ? [`${h.keanggotaan} keanggotaan di acara orang lain`] : []),
    ];
    await kirim(deps, pesan.chat.id,
      `🧹 Data uji dihapus: ${bagian.join(', ')}.\n` +
      (await modeKlienAktif(deps, pesan.from.id)
        ? 'Mode klien tetap aktif, jadi kamu bisa langsung <code>/template</code> lalu <code>/pesan</code>.'
        : 'Kamu sekarang admin. Kirim <code>/modeklien</code> kalau mau pesan sebagai klien.'), 'menu');
    return { dibalas: true };
  }

  /* Admin membuat undangan di dashboard web; klien menautkan dirinya lewat kode di sini.
     Tanpa ini, /rekap /link /pratinjau /notif tidak tahu acara mana milik klien. */
  if (perintah === '/mulai' || perintah === '/tautkan') {
    const kode = argumen.trim();
    if (!kode) {
      await kirim(deps, pesan.chat.id,
        'Kirim kode undangan dari admin dalam satu pesan, contoh:\n<code>/mulai ABCD-EFGH</code>', null);
      return { dibalas: true };
    }
    const h = await tukarKodeKlien(deps.db, { kode, tgId: pesan.from.id, nama: pesan.from.first_name });
    if (!h.ok) {
      await kirim(deps, pesan.chat.id, `Kode tidak bisa dipakai: ${esc(h.alasan)}.`, null);
      return { dibalas: true };
    }
    await kirim(deps, pesan.chat.id,
      'Terima kasih! Undangan Anda sudah tersambung ke akun Telegram ini.\n' +
      'Sekarang Anda bisa memakai tombol di bawah.', menuUtama('klien'));
    return { dibalas: true };
  }

  if (perintah === '/start') {
    // Deep link: /start <token tamu> atau /start NI-XXXXX
    if (/^[A-Za-z0-9_-]{32,64}$/.test(argumen)) {
      const [g] = await deps.db.query<{ slug: string | null }>(
        `select p.slug from guests g join projects p on p.id = g.project_id
          where g.token = $1 and g.dihapus_pada is null`, [argumen]);
      if (g) {
        await kirim(deps, pesan.chat.id,
          'Undangan kamu sudah siap. Ketuk tombol di bawah untuk membukanya.',
          { inline_keyboard: [[{ text: 'Buka undangan', url: tautanTamu(deps.appUrl, g.slug, argumen) }]] });
        return { dibalas: true };
      }
    }
    if (/^NI-[A-Z0-9]{5}$/i.test(argumen)) {
      const o = await cariPesanan(deps.db, argumen);
      // Hanya pemesannya sendiri yang melihat rincian pesanan.
      if (o && o.tgId === String(pesan.from.id)) {
        await kirim(deps, pesan.chat.id, teksStatus(o), kbStatus(o));
        return { dibalas: true };
      }
    }

    if (peran === 'admin' || peran === 'petugas') {
      if (peran === 'petugas') {
        await kirim(deps, pesan.chat.id,
          `Halo ${esc(nama)}! Kamu terdaftar sebagai <b>petugas</b>.\n\n` +
          'Check-in sekarang lewat link akses dari admin (dashboard → undangan → tab Petugas). ' +
          'Buka link itu di HP, pilih sesi, lalu pindai QR tamu — tidak perlu akun.');
        return { dibalas: true };
      }
      const https = deps.appUrl.startsWith('https://');
      const tujuan = `${deps.appUrl}/dasbor`;
      const tombol = https ? { inline_keyboard: [[{ text: 'Buka dashboard', web_app: { url: tujuan } }]] } : null;
      await kirim(deps, pesan.chat.id,
        `Halo ${esc(nama)}! Kamu masuk sebagai <b>admin</b>.\n\n` +
        (https ? 'Ketuk tombol di bawah untuk membuka dashboard.\n' : `Buka: ${esc(tujuan)}\n`) +
        'Masuk memakai email + kata sandi. Kirim /masuk kalau perlu tautannya.', tombol);
      await kirim(deps, pesan.chat.id, '<b>Menu Nusainvite</b>\nPilih kategori:', 'menu');
      await kirim(deps, pesan.chat.id, 'Menu keyboard lama dimatikan — semua tombol ada di dalam chat.', HAPUS_KEYBOARD);
    } else if (peran === 'klien') {
      // Klien tetap butuh 3 tombol jualan (contoh, paket, tanya admin), sama seperti tamu:
      // mereka yang paling mungkin pesan acara kedua. Menu klien menyusul di balasan berikutnya.
      await kirim(deps, pesan.chat.id,
        teksSambutan(nama, argumen === 'dari_undangan',
          'Acara kamu sedang disiapkan admin. Contoh undangan, paket, dan tautan rekap tetap ada di bawah; ' +
          'kirim data acara, foto, atau daftar tamu sebagai pesan biasa di chat ini.'),
        KB_SAMBUTAN);
      await kirim(deps, pesan.chat.id, '<b>Menu klien</b>\nRekap, tautan tamu, pratinjau, dan pengingat:', 'menu');
      await kirim(deps, pesan.chat.id, 'Menu keyboard lama dimatikan — semua tombol ada di dalam chat.', HAPUS_KEYBOARD);
    } else {
      const pesanan = await pesananAktif(deps.db, pesan.from.id);
      if (pesanan && (pesanan.status === 'menunggu_bayar' || pesanan.status === 'menunggu_verifikasi')) {
        await kirim(deps, pesan.chat.id, `Halo ${esc(nama)}! 👋\n\n` + teksStatus(pesanan), kbStatus(pesanan));
      } else {
        await kirim(deps, pesan.chat.id, teksSambutan(nama, argumen === 'dari_undangan'), KB_SAMBUTAN);
      }
    }
    await sinkronPerintah(deps, pesan.from.id);
    return { dibalas: true };
  }

  if (perintah === '/menu') {
    await kirim(deps, pesan.chat.id, '<b>Menu Nusainvite</b>\nPilih kategori:', 'menu');
    await kirim(deps, pesan.chat.id, 'Siap. Tombol ada di atas.', HAPUS_KEYBOARD);
    await sinkronPerintah(deps, pesan.from.id);
    return { dibalas: true };
  }

  if (perintah === '/masuk') {
    if (peran === 'admin') {
      await kirim(deps, pesan.chat.id,
        `<b>Masuk dashboard</b>\n` +
        `Buka ${esc(deps.appUrl)}/masuk dan masuk dengan email + kata sandi admin.\n\n` +
        `Belum punya kata sandi? Minta pemilik menjalankan scripts/tambah-admin.ts.`);
      return { dibalas: true };
    }
    if (peran === 'petugas') {
      await kirim(deps, pesan.chat.id,
        'Check-in sekarang lewat link akses, bukan kode.\n' +
        'Minta admin membuka dashboard → undangan → tab <b>Petugas</b>, lalu kirimkan link untukmu. ' +
        'Link itu langsung membuka pemindai QR tanpa akun.');
      return { dibalas: true };
    }
    if (peran === 'klien') {
      await kirim(deps, pesan.chat.id, DIKERJAKAN_ADMIN);
      return { dibalas: true };
    }
    await kirim(deps, pesan.chat.id, 'Halaman masuk hanya untuk admin dan petugas check-in.');
    return { dibalas: true };
  }

  if (PERINTAH_ADMIN_SAJA.includes(perintah) && peran === 'klien') {
    await kirim(deps, pesan.chat.id, DIKERJAKAN_ADMIN);
    return { dibalas: true };
  }

  if (perintah === '/link' && peran === 'klien') {
    const projectId = await proyekKlien(deps, pesan.from.id);
    const acara = projectId === null ? null : await ambilAcara(deps.db, projectId);
    if (projectId === null || !acara?.publishedAt) {
      await kirim(deps, pesan.chat.id, 'Daftar link tersedia setelah undangan diterbitkan.');
      return { dibalas: true };
    }
    await kirimLinkTamu({ db: deps.db, botToken: deps.botToken, appUrl: deps.appUrl, fetchImpl: deps.fetchImpl }, projectId);
    return { dibalas: true };
  }

  if (perintah === '/pratinjau' || perintah === '/hubungi' || perintah === '/pengingat' || perintah === '/rekap' || perintah === '/notif') {
    const projectId = peran === 'klien' ? await proyekKlien(deps, pesan.from.id) : null;
    if (projectId === null) {
      await kirim(deps, pesan.chat.id, peran === 'tamu'
        ? 'Perintah ini untuk klien yang pesanannya sudah lunas. Mulai dengan <code>/template</code>.'
        : 'Perintah ini untuk klien yang punya acara.');
      return { dibalas: true };
    }

    if (perintah === '/hubungi') {
      await kirim(deps, pesan.chat.id, '💬 Tulis pesanmu untuk admin di bawah ini, boleh juga foto atau berkas.',
        { force_reply: true, input_field_placeholder: 'Pesan untuk admin' });
      return { dibalas: true };
    }

    if (perintah === '/pratinjau') {
      const acara = await ambilAcara(deps.db, projectId);
      const status = await statusPersetujuan(deps.db, projectId);
      const hash = await hashDraft(deps.db, projectId);
      const linkPratinjau = async () => `${deps.appUrl}/p/${await pastikanTokenPratinjau(deps.db, projectId)}`;
      if (status === 'menunggu' && hash) {
        const isi = isiPratinjau(await linkPratinjau(), projectId, hash.slice(0, 16));
        await kirim(deps, pesan.chat.id, isi.text, isi.reply_markup);
      } else if (status === 'revisi') {
        await kirim(deps, pesan.chat.id, '✏️ Permintaan revisimu sedang dikerjakan admin. Pratinjau baru akan dikirim di chat ini.');
      } else if (acara?.publishedAt) {
        await kirim(deps, pesan.chat.id, '✉️ Undanganmu sudah terbit.', {
          inline_keyboard: [[{ text: '🔗 Link tamu', callback_data: 'menu:/link' }], [{ text: '« Menu', callback_data: 'nav:baru' }]],
        });
      } else if (status === 'disetujui') {
        await kirim(deps, pesan.chat.id, '✅ Pratinjau sudah kamu setujui. Admin akan segera menerbitkan undanganmu.', {
          inline_keyboard: [[{ text: 'Buka pratinjau', url: await linkPratinjau() }], [{ text: '« Menu', callback_data: 'nav:baru' }]],
        });
      } else {
        await kirim(deps, pesan.chat.id, '⏳ Admin sedang menyiapkan pratinjau undanganmu. Kamu akan dapat kabar di chat ini.');
      }
      return { dibalas: true };
    }

    if (perintah === '/pengingat') {
      const acara = await ambilAcara(deps.db, projectId);
      const konf = acara?.terbit ?? acara?.draft ?? null;
      const namaAcara = konf?.nama1 && konf?.nama2 ? `${konf.nama1} & ${konf.nama2}` : 'acara kami';
      const daftar = await tamuBelumJawab(deps.db, projectId, deps.appUrl, 30);
      if (daftar.length === 0) {
        await kirim(deps, pesan.chat.id, 'Semua tamu sudah menjawab. 🎉');
        return { dibalas: true };
      }
      const contoh = teksPengingat(namaAcara, daftar.slice(0, 5));
      await kirim(deps, pesan.chat.id,
        `<b>${daftar.length} tamu belum menjawab</b>\n\n` +
        'Teks siap kirim (salin, lalu tempel ke WhatsApp/grup):\n' +
        `<pre>${esc(contoh)}</pre>` +
        (daftar.length > 5 ? `\n…dan ${daftar.length - 5} tamu lain.` : ''));
      return { dibalas: true };
    }

    if (perintah === '/rekap') {
      const r = await ringkasan(deps.db, projectId);
      const baris = r.sesi.map((s) => `• ${esc(s.nama)}: ${s.hadir} tamu, ${s.orang} orang, ${s.checkin} check-in`).join('\n');
      await kirim(deps, pesan.chat.id,
        `<b>Rekap acara</b>\n` +
        `Diundang ${r.diundang} · Hadir ${r.hadir} · Tidak ${r.tidak} · Belum ${r.belum}\n` +
        `Akan datang ${r.orangHadir} orang · Check-in ${r.sudahCheckin}\n\n${baris || 'Belum ada sesi.'}`);
      return { dibalas: true };
    }

    const [kunci, nilai] = argumen.toLowerCase().split(/\s+/);
    if (!kunci) {
      const opsi = await ambilOpsi(deps.db, projectId);
      await kirim(deps, pesan.chat.id, teksNotif(opsi), tombolNotif(opsi));
      return { dibalas: true };
    }
    if (!['rekap', 'rsvp'].includes(kunci) || !['on', 'off', 'aktif', 'mati'].includes(nilai || '')) {
      await kirim(deps, pesan.chat.id, 'Format: <code>/notif rekap on|off</code> atau <code>/notif rsvp on|off</code>');
      return { dibalas: true };
    }
    const nyala = nilai === 'on' || nilai === 'aktif';
    const opsi = await setOpsi(deps.db, projectId, kunci as 'rekap' | 'rsvp', nyala);
    const teksBaru = teksNotif(opsi, '<b>Disimpan.</b>');
    // Dari tombol ON/OFF: ubah balon yang sama supaya tidak menumpuk pesan.
    const diedit = dariTombol
      ? await editPesan(deps.botToken, dariTombol.chatId, dariTombol.pesanId, teksBaru, tombolNotif(opsi), { fetchImpl: deps.fetchImpl })
      : 'gagal';
    if (diedit === 'gagal') await kirim(deps, pesan.chat.id, teksBaru, tombolNotif(opsi));
    return { dibalas: true };
  }

  if (perintah === '/template') {
    // Satu kartu per paket: foto (kalau ada) + poin isi + tombol Lihat contoh / Pilih ini.
    const ts = await daftarTemplate(deps.db);
    if (!ts.length) {
      await kirim(deps, pesan.chat.id, 'Paket sedang disiapkan. Ketuk 💬 Tanya admin untuk info harga.', kb([T.tanya, T.menu]));
      return { dibalas: true };
    }
    for (const t of ts) {
      if (t.gambar_url) await kirimFoto(deps, pesan.chat.id, t.gambar_url, teksKartuPaket(t), kbKartuPaket(t));
      else await kirim(deps, pesan.chat.id, teksKartuPaket(t), kbKartuPaket(t));
    }
    await kirim(deps, pesan.chat.id, 'Masih ragu? Tanya admin dulu juga boleh 🙂', kb([T.tanya, T.menu]));
    return { dibalas: true };
  }

  if (perintah === '/contoh') {
    const ts = (await daftarTemplate(deps.db)).filter((t) => t.demo_url);
    await kirim(deps, pesan.chat.id, ts.length
      ? '<b>Contoh undangan</b>\nBuka seperti tamu sungguhan: coba konfirmasi hadir dan lihat QR-nya 👇'
      : 'Contoh undangan sedang disiapkan. Ketuk 💬 Tanya admin, nanti dikirimi contohnya.',
    kb(...ts.map((t) => [{ text: `👀 Contoh ${t.nama}`.slice(0, 60), url: t.demo_url as string }]), [T.paket], [T.tanya, T.menu]));
    return { dibalas: true };
  }

  if (perintah === '/tanya') {
    await kirim(deps, pesan.chat.id, TEKS_TANYA, kb([T.menu]));
    return { dibalas: true };
  }

  if (perintah === '/pilih') {
    const t = await cariTemplate(deps.db, argumen.split(/\s+/)[0] || '');
    if (!t) {
      await kirim(deps, pesan.chat.id, 'Paket tidak ditemukan. Pilih dari daftar paket ya.', kb([T.paket]));
      return { dibalas: true };
    }
    const aktif = await pesananAktif(deps.db, pesan.from.id);
    const diganti = aktif?.status === 'menunggu_bayar' && aktif.templateKode !== t.kode ? aktif.kode : null;
    await kirim(deps, pesan.chat.id, teksRingkasan(t, diganti), kbRingkasan(t.kode));
    return { dibalas: true };
  }

  if (perintah === '/sudahtransfer') {
    const o = await pesananAktif(deps.db, pesan.from.id);
    if (!o || o.status === 'batal' || o.status === 'lunas') {
      await kirim(deps, pesan.chat.id, o?.status === 'lunas' ? 'Pesananmu sudah lunas ✅' : 'Belum ada pesanan yang perlu dibayar.', kbStatus(o));
      return { dibalas: true };
    }
    await kirim(deps, pesan.chat.id, TEKS_MINTA_BUKTI, kb([T.tanya]));
    return { dibalas: true };
  }

  if (perintah === '/batal') {
    const o = await pesananAktif(deps.db, pesan.from.id);
    if (!o || o.status !== 'menunggu_bayar') {
      await kirim(deps, pesan.chat.id, o?.status === 'menunggu_verifikasi'
        ? 'Buktimu sedang dicek admin, jadi pesanan tidak bisa dibatalkan sendiri. Ketuk 💬 Tanya admin.'
        : 'Tidak ada pesanan yang bisa dibatalkan.', kbStatus(o));
      return { dibalas: true };
    }
    if (argumen !== 'ya') {
      await kirim(deps, pesan.chat.id, `Yakin batalkan pesanan <b>${esc(o.kode)}</b>?`,
        kb([{ text: '✖️ Ya, batalkan', callback_data: 'menu:/batal ya' }], [{ text: '« Tidak jadi', callback_data: 'menu:/status' }]));
      return { dibalas: true };
    }
    const kode = await batalOlehPemesan(deps.db, pesan.from.id);
    await kirim(deps, pesan.chat.id, kode ? teksDibatalkan(kode) : 'Pesanan tidak bisa dibatalkan.', KB_DIBATALKAN);
    if (kode) await keAdmin(deps, `Pesanan <b>${esc(kode)}</b> dibatalkan oleh pemesan.`);
    return { dibalas: true };
  }

  if (perintah === '/setbayar' || perintah === '/setpaket') {
    if (!asliAdmin) return { dibalas: false, alasan: 'bukan admin' };
    if (perintah === '/setbayar') {
      if (argumen) await simpanPengaturan(deps.db, 'bayar_teks', teksPerintah.replace(/^\S+\s*/, ''));
      const info = await infoBayar(deps.db, deps.paymentInfo);
      await kirim(deps, pesan.chat.id,
        (argumen ? 'Info bayar disimpan ✅\n\n' : '') +
        `<b>Info bayar sekarang</b>\n${esc(info.teks || '(belum diatur)')}\nQRIS: ${info.qris ? 'ada ✅' : 'belum ada'}\n\n` +
        'Ubah teks: <code>/setbayar BCA 1234567890 a.n. Nama</code> (boleh beberapa baris)\n' +
        'Ubah QRIS: kirim foto QRIS dengan caption <code>/setbayar</code>', null);
      return { dibalas: true };
    }
    // /setpaket <kode> demo <url> | /setpaket <kode> poin\n- a\n- b
    const [kodeT, bagian] = argumen.split(/\s+/);
    const isi = teksPerintah.replace(/^\S+\s+\S+\s+\S+\s*/, '').trim();
    if (kodeT && (bagian === 'demo' || bagian === 'poin') && isi) {
      const nilai = bagian === 'poin' ? isi.split('\n').map((p) => p.replace(/^[-•*\s]+/, '').trim()).filter(Boolean).join('\n') : isi;
      const kolom = bagian === 'demo' ? 'demo_url' : 'poin';
      const [t] = await deps.db.query<{ kode: string }>(`update templates set ${kolom} = $2 where kode = $1 returning kode`, [kodeT.toLowerCase(), nilai]);
      await kirim(deps, pesan.chat.id, t ? `Paket <b>${esc(t.kode)}</b>: ${bagian} disimpan ✅` : 'Kode paket tidak ditemukan.', null);
      return { dibalas: true };
    }
    const ts = await daftarTemplate(deps.db);
    await kirim(deps, pesan.chat.id,
      '<b>Paket</b>\n' + ts.map((t) => `• <code>${esc(t.kode)}</code> · demo ${t.demo_url ? '✅' : '—'} · poin ${t.poin ? '✅' : '—'} · foto ${t.gambar_url ? '✅' : '—'}`).join('\n') +
      '\n\nContoh:\n<code>/setpaket boarding-pass demo https://…/u/token</code>\n' +
      '<code>/setpaket boarding-pass poin</code> lalu satu poin per baris\n' +
      'Foto: kirim gambar dengan caption <code>/setpaket boarding-pass</code>', null);
    return { dibalas: true };
  }

  if (perintah === '/pesan') {
    let kodeTemplate = (argumen.split(/\s+/)[0] || '').toLowerCase();
    if (!kodeTemplate) {
      // Tanpa pilihan: kalau hanya satu template, pakai itu; kalau lebih, tampilkan daftar.
      const ts = await daftarTemplate(deps.db);
      if (ts.length !== 1) {
        await kirim(deps, pesan.chat.id, 'Pilih paketnya dulu ya 👇', kb([T.paket]));
        return { dibalas: true };
      }
      kodeTemplate = ts[0].kode;
    }
    // Pesanan belum dibayar: paket sama → tampilkan lagi cara bayar; paket lain → ganti paket.
    const aktif = await pesananAktif(deps.db, pesan.from.id);
    if (aktif?.status === 'menunggu_bayar') {
      if (aktif.templateKode === kodeTemplate) {
        await kirimInstruksiBayar(deps, pesan.chat.id, aktif, false);
        return { dibalas: true };
      }
      await batalOlehPemesan(deps.db, pesan.from.id, 'ganti paket');
    }
    const h = await buatPesanan(deps.db, { tgId: pesan.from.id, nama: nama || '', kodeTemplate });
    if (!h.ok) {
      await kirim(deps, pesan.chat.id, `Belum bisa memesan: ${esc(h.alasan)}.`, kbStatus(aktif));
      return { dibalas: true };
    }
    const o = h.pesanan;
    await kirimInstruksiBayar(deps, pesan.chat.id, o, true);
    await keAdmin(deps, `Pesanan baru: <b>${esc(o.kode)}</b> dari ${esc(nama || '')} (${pesan.from.id})`);
    return { dibalas: true };
  }

  if (perintah === '/status') {
    const o = await pesananAktif(deps.db, pesan.from.id);
    await kirim(deps, pesan.chat.id, o ? teksStatus(o) : 'Belum ada pesanan. Lihat paketnya dulu yuk 👇', kbStatus(o));
    return { dibalas: true };
  }

  if (perintah === '/bayar') {
    const o = await pesananAktif(deps.db, pesan.from.id);
    if (o?.status === 'menunggu_bayar') await kirimInstruksiBayar(deps, pesan.chat.id, o, false);
    else await kirim(deps, pesan.chat.id, o ? teksStatus(o) : 'Belum ada pesanan. Pilih paket dulu ya 👇', kbStatus(o));
    return { dibalas: true };
  }

  if (perintah === '/pesanan' || perintah === '/lunas' || perintah === '/tolak' || perintah === '/acara') {
    // Admin asli tetap boleh walau sedang mode klien (uji).
    if (peran !== 'admin' && !asliAdmin) {
      await kirim(deps, pesan.chat.id, 'Perintah ini hanya untuk admin.');
      return { dibalas: true };
    }
    if (perintah === '/acara') {
      const daftar = await daftarAcaraAktif(deps.db);
      await kirim(deps, pesan.chat.id, teksAcaraAktif(daftar), daftar.length ? tombolAcaraAktif(daftar, deps.appUrl) : undefined);
      return { dibalas: true };
    }
    if (perintah === '/pesanan') {
      const daftar = await pesananMenunggu(deps.db);
      const tampil = daftar.slice(0, 10);
      await kirim(deps, pesan.chat.id,
        `<b>Pesanan menunggu (${daftar.length})</b>` +
        (daftar.length === 0 ? '\n\nTidak ada.' : daftar.length > tampil.length ? `\nMenampilkan ${tampil.length} terbaru.` : ''));
      for (const o of tampil) await kirimKartu(deps, pesan.chat.id, o);
      return { dibalas: true };
    }
    const kode = argumen.trim();
    if (!kode) {
      await kirim(deps, pesan.chat.id, `Format: <code>${perintah} NI-XXXXX</code>`);
      return { dibalas: true };
    }
    if (perintah === '/lunas') {
      const h = await tandaiLunas(deps.db, kode, pesan.from.id);
      if (!h.ok) {
        await kirim(deps, pesan.chat.id, `Gagal: ${esc(h.alasan)}`);
        return { dibalas: true };
      }
      await kirim(deps, pesan.chat.id, `Pesanan ${esc(kode)} ditandai <b>lunas</b>. Klien diberi tahu untuk mengirim data acara.`);
      await kabariKlienLunas(deps, kode, h.klienTgId);
      return { dibalas: true };
    }
    const h = await tandaiBatal(deps.db, kode, pesan.from.id);
    if (!h.ok) {
      await kirim(deps, pesan.chat.id, `Gagal: ${esc(h.alasan)}`);
      return { dibalas: true };
    }
    await kirim(deps, pesan.chat.id, `Pesanan ${esc(kode)} dibatalkan.`);
    await kabariPemesanBatal(deps, kode);
    return { dibalas: true };
  }

  if (perintah === '/bantuan' || perintah === '/help') {
    await kirim(deps, pesan.chat.id, BANTUAN[peran], 'menu');
    return { dibalas: true };
  }

  await kirim(deps, pesan.chat.id,
    'Perintah itu belum ada. Pilih lewat menu di bawah, atau kirim /bantuan.', 'menu');
  return { dibalas: true };
}
