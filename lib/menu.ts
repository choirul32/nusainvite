/* Menu tombol bot (keyboard tetap di bawah kolom chat).
   Label tombol dipetakan ke perintah supaya ketukan = perintah biasa. */

export type ItemMenu = { label: string; perintah: string };

export const MENU_TAMU: ItemMenu[][] = [
  [{ label: '🖼 Template', perintah: '/template' }, { label: '💳 Pesan', perintah: '/pesan boarding-pass' }],
  [{ label: '📦 Status pesanan', perintah: '/status' }, { label: '❓ Bantuan', perintah: '/bantuan' }],
];

export const MENU_PETUGAS: ItemMenu[][] = [
  [{ label: '📊 Rekap', perintah: '/rekap' }, { label: '🔑 Masuk dashboard', perintah: '/masuk' }],
  [{ label: '❓ Bantuan', perintah: '/bantuan' }],
];

export const MENU_PEMILIK: ItemMenu[][] = [
  [{ label: '🎪 Buat acara', perintah: '/buat' }, { label: '👥 Tamu', perintah: '/tamu' }],
  [{ label: '📊 Rekap', perintah: '/rekap' }, { label: '✉️ Terbit', perintah: '/terbit' }],
  [{ label: '🎨 Tema', perintah: '/tema' }, { label: '🔔 Notifikasi', perintah: '/notif' }],
  [{ label: '🔑 Masuk dashboard', perintah: '/masuk' }, { label: '👤 Petugas', perintah: '/petugas' }],
  [{ label: '🖼 Template', perintah: '/template' }, { label: '❓ Bantuan', perintah: '/bantuan' }],
];

export function menuUntuk(peran: 'pemilik' | 'petugas' | null): ItemMenu[][] {
  if (peran === 'pemilik') return MENU_PEMILIK;
  if (peran === 'petugas') return MENU_PETUGAS;
  return MENU_TAMU;
}

/* reply_markup keyboard tetap. is_persistent menjaga menu tidak hilang. */
export function papanMenu(peran: 'pemilik' | 'petugas' | null) {
  return {
    keyboard: menuUntuk(peran).map((baris) => baris.map((i) => ({ text: i.label }))),
    resize_keyboard: true,
    is_persistent: true,
    input_field_placeholder: peran ? 'Pilih menu atau ketik perintah…' : 'Pilih menu di bawah…',
  };
}

const PETA = new Map(
  [...MENU_PEMILIK, ...MENU_PETUGAS, ...MENU_TAMU].flat().map((i) => [i.label, i.perintah] as const),
);

/* Ketukan tombol dikirim sebagai teks label; ubah jadi perintah. */
export function perintahDariMenu(teks: string): string | null {
  return PETA.get(teks.trim()) ?? null;
}
