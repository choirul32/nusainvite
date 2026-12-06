import type { Db } from './db';
import type { Pesanan, Template } from './pesanan.ts';

/* Teks dan tombol untuk calon klien (docs/product/bot-closing.md).
   Bahasa santai "kamu", tanpa jargon, dengan janji waktu yang jelas. */

export const JANJI_CEK = 'Bukti dicek maks. 1×24 jam (biasanya kurang dari 1 jam pukul 08.00–21.00).';
export const JANJI_JADI = 'Undangan siap 1–2 hari setelah datamu lengkap.';

const esc = (s: unknown) => String(s ?? '').replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c] as string));
export const rupiah = (n: number) => `Rp${n.toLocaleString('id-ID')}`;

/* ---------- Pengaturan (kunci -> nilai) ---------- */

export async function ambilPengaturan(db: Db, kunci: string): Promise<string | null> {
  const [r] = await db.query<{ nilai: string }>(`select nilai from pengaturan where kunci = $1`, [kunci]).catch(() => []);
  return r?.nilai ?? null;
}

export async function simpanPengaturan(db: Db, kunci: string, nilai: string): Promise<void> {
  await db.query(
    `insert into pengaturan (kunci, nilai) values ($1, $2)
     on conflict (kunci) do update set nilai = excluded.nilai, diubah_pada = now()`,
    [kunci, nilai],
  );
}

export type InfoBayar = { teks: string | null; qris: string | null };

/* Teks rekening dari /setbayar, jatuh ke env PAYMENT_INFO kalau belum diatur. */
export async function infoBayar(db: Db, cadangan?: string): Promise<InfoBayar> {
  return {
    teks: (await ambilPengaturan(db, 'bayar_teks')) || cadangan || null,
    qris: await ambilPengaturan(db, 'bayar_qris'),
  };
}

/* Nomor panjang (rekening/HP) dibungkus <code> supaya bisa disalin sekali ketuk. */
export function teksMudahDisalin(teks: string): string {
  return esc(teks).replace(/\d[\d -]{6,}\d/g, (m) => `<code>${m}</code>`);
}

/* ---------- Tombol ---------- */

type Tombol = { text: string; callback_data?: string; url?: string };
const cb = (text: string, perintah: string): Tombol => ({ text, callback_data: `menu:${perintah}`.slice(0, 64) });

export const T = {
  contoh: cb('👀 Lihat contoh', '/contoh'),
  paket: cb('💰 Paket & harga', '/template'),
  tanya: cb('💬 Tanya admin', '/tanya'),
  status: cb('📦 Status pesanan', '/status'),
  bayar: cb('💳 Cara bayar', '/bayar'),
  sudahTransfer: cb('📷 Saya sudah transfer', '/sudahtransfer'),
  kirimUlang: cb('📷 Kirim ulang bukti', '/sudahtransfer'),
  ganti: cb('🔄 Ganti paket', '/template'),
  batal: cb('✖️ Batalkan pesanan', '/batal'),
  menu: { text: '« Menu', callback_data: 'nav:baru' } as Tombol,
};

export const kb = (...baris: Tombol[][]) => ({ inline_keyboard: baris.filter((b) => b.length) });

export const KB_SAMBUTAN = kb([T.contoh], [T.paket], [T.tanya]);

/* ---------- Teks ---------- */

export function teksSambutan(nama: string | undefined, dariUndangan: boolean, tambahan?: string): string {
  const halo = nama ? `Halo ${esc(nama)}! 👋\n\n` : '';
  const pembuka = dariUndangan
    ? 'Suka undangan yang barusan kamu buka? Kamu bisa punya yang seperti itu untuk acaramu.'
    : 'Nusainvite bikin undangan pernikahan digital bergaya <b>boarding pass</b> ✈️';
  return halo + pembuka + '\n\n' +
    (tambahan ? esc(tambahan) + '\n\n' : '') +
    '• Tamu konfirmasi hadir cukup sekali ketuk\n' +
    '• Tiap tamu dapat QR pribadi, cukup scan di pintu masuk\n' +
    '• Semua dikerjakan admin, kamu cukup kirim data\n\n' +
    'Mulai dari lihat contohnya dulu 👇';
}

const LABEL_STATUS: Record<string, string> = {
  menunggu_bayar: 'menunggu pembayaran',
  menunggu_verifikasi: 'bukti sedang dicek admin',
  lunas: 'lunas ✅',
  batal: 'dibatalkan',
};
export const labelStatus = (s: string) => LABEL_STATUS[s] || s.replace('_', ' ');

export function teksStatus(o: Pesanan): string {
  const langkah: Record<string, string> = {
    menunggu_bayar: 'Langkah berikutnya: transfer, lalu ketuk <b>📷 Saya sudah transfer</b>.',
    menunggu_verifikasi: JANJI_CEK,
    lunas: 'Kirim data acaramu di chat ini. ' + JANJI_JADI,
    batal: 'Kamu bisa pilih paket lagi kapan saja.',
  };
  return `Pesanan <b>${esc(o.kode)}</b>\n` +
    `Paket: ${esc(o.templateNama || '-')} · ${rupiah(o.harga)}\n` +
    `Status: <b>${esc(labelStatus(o.status))}</b>\n\n` +
    (langkah[o.status] || '');
}

export function kbStatus(o: Pesanan | null) {
  if (!o || o.status === 'batal') return kb([T.paket], [T.tanya, T.menu]);
  if (o.status === 'menunggu_bayar') return kb([T.sudahTransfer], [T.bayar, T.tanya], [T.ganti, T.batal]);
  if (o.status === 'menunggu_verifikasi') return kb([T.tanya, T.menu]);
  return kb([T.menu]);
}

const daftarPoin = (t: Template) =>
  (t.poin || t.deskripsi || '').split('\n').map((p) => p.trim()).filter(Boolean).map((p) => `✓ ${esc(p)}`).join('\n');

export function teksKartuPaket(t: Template): string {
  return `<b>${esc(t.nama)}</b> · <b>${rupiah(t.harga)}</b>\n\n${daftarPoin(t)}\n\n⏱ ${JANJI_JADI}`;
}

export function kbKartuPaket(t: Template) {
  return kb(
    [...(t.demo_url ? [{ text: '👀 Lihat contoh', url: t.demo_url }] : []), cb('✅ Pilih ini', `/pilih ${t.kode}`)],
  );
}

export function teksRingkasan(t: Template, adaPesananLain: string | null): string {
  return `<b>Ringkasan pesanan</b>\n\n` +
    `Paket: <b>${esc(t.nama)}</b>\nHarga: <b>${rupiah(t.harga)}</b> (sekali bayar)\n\n` +
    `${daftarPoin(t)}\n\n` +
    '<b>Langkahnya:</b>\n' +
    '1. Transfer atau scan QRIS\n' +
    '2. Kirim foto bukti di chat ini (dicek maks. 1×24 jam)\n' +
    '3. Kirim data acara: nama mempelai, jadwal, lokasi, daftar tamu\n' +
    `4. ${JANJI_JADI} Kamu lihat pratinjaunya dulu sebelum disebar.` +
    (adaPesananLain ? `\n\nPesanan <b>${esc(adaPesananLain)}</b> yang belum dibayar akan diganti dengan paket ini.` : '');
}

export const kbRingkasan = (kode: string) => kb([cb('✅ Ya, pesan', `/pesan ${kode}`)], [cb('« Kembali', '/template')]);

export function teksInstruksiBayar(o: Pesanan, info: InfoBayar, baru: boolean): string {
  return (baru ? 'Pesanan dibuat ✅\n\n' : '') +
    `Nomor pesanan: <b>${esc(o.kode)}</b>\n` +
    `Paket: ${esc(o.templateNama || o.templateKode || '-')}\n` +
    `Total: <b>${rupiah(o.harga)}</b>\n\n` +
    '<b>Cara bayar</b>\n' +
    (info.teks ? `${teksMudahDisalin(info.teks)}\n` : 'Info rekening belum tersedia. Ketuk 💬 Tanya admin.\n') +
    (info.qris ? 'Atau scan QRIS di atas (bisa dari semua m-banking & e-wallet).\n' : '') +
    `\nSetelah transfer, ketuk <b>📷 Saya sudah transfer</b> lalu kirim foto buktinya.\n${JANJI_CEK}`;
}

export const KB_BAYAR = kb([T.sudahTransfer], [T.tanya], [T.ganti, T.batal]);

export const TEKS_MINTA_BUKTI =
  'Kirim <b>foto bukti transfer</b> di chat ini 📷\nScreenshot dari m-banking atau e-wallet juga boleh.';

export const teksBuktiDiterima = (kode: string) =>
  `Bukti diterima ✅ untuk pesanan <b>${esc(kode)}</b>.\n\n${JANJI_CEK}\nKabar lunas akan masuk di chat ini.`;

export const TEKS_TANYA =
  'Tulis pertanyaanmu di chat ini, admin akan membalas di sini 💬\n(biasanya kurang dari 1 jam pukul 08.00–21.00)';

export const TEKS_DITERUSKAN =
  'Pesanmu sudah diteruskan ke admin ✅ Balasannya akan masuk di chat ini.\n\nSambil menunggu, kamu bisa lihat contoh atau paketnya:';

/* Alasan cepat saat admin menolak bukti. Kode pendek dipakai di callback_data. */
export const ALASAN_TOLAK: Record<string, string> = {
  r1: 'nominal transfer belum sesuai',
  r2: 'foto bukti tidak terbaca',
  r3: 'dana belum masuk ke rekening kami',
};

export const teksBuktiDitolak = (kode: string, alasan: string) =>
  `Maaf, bukti untuk pesanan <b>${esc(kode)}</b> belum bisa diterima: <b>${esc(alasan)}</b>.\n\n` +
  'Silakan cek lagi, lalu kirim ulang buktinya. Kalau bingung, ketuk 💬 Tanya admin.';

export const KB_DITOLAK = kb([T.kirimUlang], [T.bayar, T.tanya]);

export const teksDibatalkan = (kode: string) =>
  `Pesanan <b>${esc(kode)}</b> dibatalkan.\n\nKamu bisa pilih paket lagi kapan saja, atau tanya admin kalau ada yang kurang jelas.`;

export const KB_DIBATALKAN = kb([T.paket], [T.tanya]);

export const teksLunas = (kode: string) =>
  `Pembayaran <b>${esc(kode)}</b> diterima ✅ Terima kasih!\n\n` +
  '<b>Sekarang kirim data acaramu di chat ini:</b>\n' +
  '1. Nama kedua mempelai\n' +
  '2. Tanggal, jam, dan lokasi acara\n' +
  '3. Foto (boleh menyusul)\n' +
  '4. Daftar tamu, satu nama per baris. Contoh:\n<code>Budi Santoso | 2</code>\n' +
  '   (angka = jumlah orang). Bisa juga kirim file Excel/CSV.\n\n' +
  `${JANJI_JADI} Kamu dapat pratinjau dulu sebelum undangan disebar.`;

export const BANTUAN_TAMU = [
  '<b>Bantuan Nusainvite</b>',
  '/contoh — lihat contoh undangan',
  '/template — paket & harga',
  '/tanya — tanya admin',
  '/bayar — cara bayar',
  '/status — status pesanan',
  '',
  'Atau langsung tulis pertanyaanmu di chat ini, admin akan membalas.',
].join('\n');
