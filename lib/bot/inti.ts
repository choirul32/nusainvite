import type { Db } from '../db';
import { cariAnggota } from '../anggota.ts';
import { tgAdmin } from '../admin.ts';
import { ringkasan } from '../dashboard.ts';
import { ambilAcara } from '../acara.ts';
import { ambilOpsi, setOpsi, jadikanTeks, type OpsiNotif } from '../opsi-notif.ts';
import { tamuBelumJawab, teksPengingat } from '../pengingat.ts';
import { kirimPesan, jawabCallback, editPesan, panggilBot } from '../telegram-api.ts';
import { menuUtama, submenu, judulSubmenu, GRUP, HAPUS_KEYBOARD, MENU_KECIL, perintahDariMenu, type PeranMenu } from '../menu.ts';
import { setujui, mintaRevisi, statusPersetujuan, hashDraft, pastikanTokenPratinjau, isiPratinjau } from '../persetujuan.ts';
import { teruskanKeAdmin, balasAdmin } from '../relay.ts';
import { kirimLinkTamu } from '../link-tamu.ts';
import { tautanTamu } from '../tautan-tamu.ts';
import { modeKlienAktif, setModeKlien, adaPetaRelay, hapusDataUji } from '../mode-uji.ts';
import { pasangPerintahChat } from '../perintah-bot.ts';
import { tukarKodeKlien } from '../tautan-klien.ts';
import { daftarAcaraAktif, teksAcaraAktif, tombolAcaraAktif } from '../acara-aktif.ts';
import {
  sudahLunas, punyaAcaraBerjalan, daftarTemplate, buatPesanan, pesananAktif, cariPesanan, pesananMenunggu, simpanBukti, tandaiLunas, tandaiBatal,
  cariTemplate, tolakBukti, batalOlehPemesan,
  type Pesanan,
} from '../pesanan.ts';
import {
  T, kb, KB_SAMBUTAN, KB_BAYAR, KB_DITOLAK, KB_DIBATALKAN, ALASAN_TOLAK, BANTUAN_TAMU, TEKS_MINTA_BUKTI, TEKS_TANYA, TEKS_DITERUSKAN,
  teksSambutan, teksStatus, kbStatus, teksKartuPaket, kbKartuPaket, teksRingkasan, kbRingkasan, teksInstruksiBayar,
  teksBuktiDiterima, teksBuktiDitolak, teksDibatalkan, teksLunas, infoBayar, simpanPengaturan,
} from '../jualan.ts';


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

export const esc = (s: unknown) => String(s ?? '').replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c] as string));
export const rupiah = (n: number) => `Rp${n.toLocaleString('id-ID')}`;


/* Peran pengirim untuk menu dan teks. Admin dari env, sisanya dari tabel members. */
export async function peranBot(deps: BotDeps, tgId: number): Promise<PeranMenu> {
  if (deps.adminTgId !== undefined && tgId === deps.adminTgId && !(await modeKlienAktif(deps, tgId))) return 'admin';
  const a = await cariAnggota(deps.db, tgId).catch(() => null);
  if (!a) return 'tamu';
  return a.peran === 'petugas' ? 'petugas' : 'klien';
}

/* Info mode uji hanya untuk admin asli saat ALLOW_TEST_MODE=1. */
export async function infoUji(deps: BotDeps, tgId: number): Promise<{ modeKlien: boolean } | undefined> {
  if (!deps.allowTestMode || deps.adminTgId === undefined || tgId !== deps.adminTgId) return undefined;
  return { modeKlien: await modeKlienAktif(deps, tgId) };
}

/* Menu utama sesuai peran dan keadaan: tombol Bayar untuk tamu yang belum lunas, tombol mode uji. */
export async function menuUntuk(deps: BotDeps, tgId: number) {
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

export async function adaPesananMenunggu(deps: BotDeps, tgId: number): Promise<boolean> {
  const o = await pesananAktif(deps.db, tgId).catch(() => null);
  return Boolean(o && (o.status === 'menunggu_bayar' || o.status === 'menunggu_verifikasi'));
}

/* Daftar perintah "/" di chat ini mengikuti peran terkini. Gagal pun tidak mengganggu balasan. */
export async function sinkronPerintah(deps: BotDeps, tgId: number): Promise<void> {
  const peran = await peranBot(deps, tgId).catch(() => 'tamu' as const);
  await pasangPerintahChat(deps.botToken, tgId, peran, await infoUji(deps, tgId), { fetchImpl: deps.fetchImpl }).catch(() => false);
}

/* keyboard: undefined = tombol kecil "« Menu"; 'menu' = menu utama penuh; null = tanpa tombol. */
export async function kirim(deps: BotDeps, chatId: number, text: string, keyboard?: unknown) {
  const bawah = keyboard === 'menu' ? await menuUntuk(deps, chatId) : keyboard === undefined ? MENU_KECIL : keyboard;
  return kirimPesan(deps.botToken, { chat_id: chatId, text, parse_mode: 'HTML', ...(bawah ? { reply_markup: bawah } : {}) }, {
    fetchImpl: deps.fetchImpl,
  });
}

/* Foto + caption (file_id atau URL). Gagal (mis. file_id basi) → kirim teks saja. */
export async function kirimFoto(deps: BotDeps, chatId: number, foto: string, caption: string, keyboard?: unknown) {
  const h = await panggilBot(deps.botToken, 'sendPhoto', {
    chat_id: chatId, photo: foto, caption, parse_mode: 'HTML', ...(keyboard ? { reply_markup: keyboard } : {}),
  }, { fetchImpl: deps.fetchImpl });
  if (!h?.ok) await kirim(deps, chatId, caption, keyboard ?? null);
}

/* Instruksi bayar: gambar QRIS dulu (kalau ada), lalu teks rekening + tombol. */
export async function kirimInstruksiBayar(deps: BotDeps, chatId: number, o: Pesanan, baru: boolean) {
  const info = await infoBayar(deps.db, deps.paymentInfo);
  if (info.qris) await kirimFoto(deps, chatId, info.qris, `QRIS · bayar <b>${rupiah(o.harga)}</b>`);
  await kirim(deps, chatId, teksInstruksiBayar(o, info, baru), KB_BAYAR);
}

export const BANTUAN: Record<PeranMenu, string> = {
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

export const DIKERJAKAN_ADMIN = 'Bagian ini dikerjakan admin. Kirim pesan biasa di chat ini untuk minta perubahan.';
/* Ejaan lain untuk perintah mode uji. */
export const ALIAS: Record<string, string> = {
  '/modeclient': '/modeklien', '/mode_klien': '/modeklien', '/mode_client': '/modeklien', '/klien': '/modeklien',
  '/mode_admin': '/modeadmin', '/reset_uji': '/resetuji', '/hapusuji': '/resetuji',
};
export const PERINTAH_ADMIN_SAJA = ['/buat', '/sesi', '/tamu', '/terbit', '/tema', '/petugas', '/masuk'];

/* Notifikasi ke semua admin: admin utama (env) + akun dashboard yang punya tg_id. */
export async function daftarAdmin(deps: BotDeps): Promise<number[]> {
  const ids = new Set<number>();
  if (deps.adminTgId !== undefined) ids.add(deps.adminTgId);
  for (const id of await tgAdmin(deps.db)) ids.add(id);
  return [...ids];
}

export async function keAdmin(deps: BotDeps, teks: string, kb?: unknown) {
  for (const id of await daftarAdmin(deps)) await kirim(deps, id, teks, kb as never ?? null);
}

/* ---------- Kartu pesanan untuk admin: foto bukti/teks + tombol Lunas/Tolak ---------- */

export const LABEL_STATUS: Record<string, string> = {
  menunggu_bayar: 'menunggu bayar', menunggu_verifikasi: 'menunggu verifikasi', lunas: 'lunas', batal: 'batal',
};

export function teksKartu(o: Pesanan, catatan?: string): string {
  return `🧾 <b>${esc(o.kode)}</b> · ${esc(o.templateNama || '-')} · ${rupiah(o.harga)}\n` +
    `Status: ${esc(LABEL_STATUS[o.status] || o.status)}${o.buktiFileId ? ' · bukti ✓' : ' · belum ada bukti'}` +
    (catatan ? `\n\n${catatan}` : '');
}

export const tombolKartu = (kode: string) => ({
  inline_keyboard: [[
    { text: '✅ Lunas', callback_data: `psn:l:${kode}` },
    { text: '❌ Tolak', callback_data: `psn:t:${kode}` },
  ]],
});

export async function kirimKartu(deps: BotDeps, chatId: number, o: Pesanan) {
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
export async function ubahKartu(deps: BotDeps, chatId: number, pesanId: number, foto: boolean, teks: string, kb?: unknown) {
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

export function tombolNotif(o: OpsiNotif) {
  return {
    inline_keyboard: [
      [{ text: `📊 Rekap harian: ${o.rekap ? 'ON' : 'OFF'}`, callback_data: `menu:/notif rekap ${o.rekap ? 'off' : 'on'}` }],
      [{ text: `🔔 RSVP baru: ${o.rsvp ? 'ON' : 'OFF'}`, callback_data: `menu:/notif rsvp ${o.rsvp ? 'off' : 'on'}` }],
      [{ text: '« Menu', callback_data: 'nav:baru' }],
    ],
  };
}
export const teksNotif = (o: OpsiNotif, awal = '<b>Notifikasi acara ini</b>') =>
  `${awal}\n${jadikanTeks(o)}\n\nKetuk tombol untuk menyalakan atau mematikan.`;

/* Acara milik klien (anggota peran klien/pemilik), bukan acara tempat dia petugas. */
export async function proyekKlien(deps: BotDeps, tgId: number): Promise<number | null> {
  const [m] = await deps.db.query<{ project_id: string }>(
    `select project_id::text from members where tg_id = $1 and peran in ('klien','pemilik') order by project_id desc limit 1`,
    [tgId],
  );
  return m ? Number(m.project_id) : null;
}


/* Re-export modul yang dipakai dispatcher & handler supaya impor tetap satu pintu. */
export * from '../menu.ts';
export * from '../jualan.ts';
export * from '../pesanan.ts';
export * from '../telegram-api.ts';
export * from '../opsi-notif.ts';
export * from '../acara.ts';
export * from '../persetujuan.ts';
export * from '../mode-uji.ts';
export * from '../tautan-klien.ts';
export * from '../link-tamu.ts';
export * from '../tautan-tamu.ts';
export * from '../acara-aktif.ts';
export * from '../pengingat.ts';
export * from '../relay.ts';
export * from '../perintah-bot.ts';

export type Pesan = NonNullable<Update['message']> & { from: { id: number; first_name?: string } };
