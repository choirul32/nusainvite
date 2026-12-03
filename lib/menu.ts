/* Menu bot bertingkat: menu utama → submenu → perintah.
   Semua tombol inline (callback_data), supaya tidak menutupi keyboard HP. */

export type ItemMenu = { label: string; perintah?: string; grup?: string };
export type GrupMenu = { id: string; label: string; items: ItemMenu[] };

export const GRUP: Record<string, GrupMenu> = {
  acara: {
    id: 'acara',
    label: '🎪 Acara',
    items: [
      { label: '📅 Tambah sesi', perintah: '/sesi' },
      { label: '✉️ Terbitkan undangan', perintah: '/terbit' },
      { label: '📊 Lihat rekap', perintah: '/rekap' },
    ],
  },
  tamu: {
    id: 'tamu',
    label: '👥 Tamu',
    items: [
      { label: '📋 Daftar tamu', perintah: '/tamu' },
      { label: '🔔 Pengingat tamu', perintah: '/pengingat' },
      { label: '🔕 Notifikasi & rekap', perintah: '/notif' },
    ],
  },
  tampilan: {
    id: 'tampilan',
    label: '🎨 Tampilan',
    items: [
      { label: '🎨 Ganti tema', perintah: '/tema' },
      { label: '🖼 Katalog template', perintah: '/template' },
      { label: '🔔 Pengaturan notifikasi', perintah: '/notif' },
    ],
  },
  akun: {
    id: 'akun',
    label: '👤 Akun',
    items: [
      { label: '🔑 Masuk dashboard', perintah: '/masuk' },
      { label: '👥 Kelola petugas', perintah: '/petugas' },
      { label: '❓ Bantuan lengkap', perintah: '/bantuan' },
    ],
  },
};

export const MENU_UTAMA: Record<'pemilik' | 'petugas' | 'tamu', ItemMenu[][]> = {
  pemilik: [
    [{ label: '🎪 Acara', grup: 'acara' }, { label: '👥 Tamu', grup: 'tamu' }],
    [{ label: '🎨 Tampilan', grup: 'tampilan' }, { label: '👤 Akun', grup: 'akun' }],
    [{ label: '📊 Rekap', perintah: '/rekap' }, { label: '🔑 Masuk dashboard', perintah: '/masuk' }],
  ],
  petugas: [
    [{ label: '📊 Rekap', perintah: '/rekap' }, { label: '🔑 Masuk dashboard', perintah: '/masuk' }],
    [{ label: '❓ Bantuan', perintah: '/bantuan' }],
  ],
  tamu: [
    [{ label: '🖼 Template', perintah: '/template' }, { label: '💳 Pesan', perintah: '/pesan boarding-pass' }],
    [{ label: '📦 Status pesanan', perintah: '/status' }, { label: '❓ Bantuan', perintah: '/bantuan' }],
  ],
};

function tombol(i: ItemMenu) {
  const cb = i.grup ? `nav:${i.grup}` : i.perintah ? `menu:${i.perintah}` : 'noop';
  return { text: i.label, callback_data: cb };
}

export function menuUtama(peran: 'pemilik' | 'petugas' | 'tamu') {
  return { inline_keyboard: MENU_UTAMA[peran].map((baris) => baris.map(tombol)) };
}

export function submenu(grupId: string) {
  const g = GRUP[grupId];
  if (!g) return menuUtama('pemilik');
  const baris = g.items.map((i) => [tombol(i)]);
  baris.push([{ text: '« Menu utama', callback_data: 'nav:utama' }]);
  return { inline_keyboard: baris };
}

export function judulSubmenu(grupId: string): string {
  const g = GRUP[grupId];
  return g ? `<b>${g.label}</b>` : '<b>Menu</b>';
}

/* Label tombol lama (keyboard teks) tetap dikenali agar tidak error. */
const PETA = new Map(
  [...Object.values(GRUP).flatMap((g) => g.items), ...Object.values(MENU_UTAMA).flat(2)]
    .concat([
      { label: '🎪 Buat acara', perintah: '/buat' },
      { label: '✉️ Terbit', perintah: '/terbit' },
      { label: '🎨 Tema', perintah: '/tema' },
      { label: '🔔 Notifikasi', perintah: '/notif' },
      { label: '👤 Petugas', perintah: '/petugas' },
      { label: '🖼 Template', perintah: '/template' },
    ])
    .filter((i): i is ItemMenu & { perintah: string } => Boolean(i.perintah))
    .map((i) => [i.label, i.perintah] as const),
);

export function perintahDariMenu(teks: string): string | null {
  return PETA.get(teks.trim()) ?? null;
}

/* Dipakai sekali untuk membersihkan keyboard tombol lama di klien Telegram. */
export const HAPUS_KEYBOARD = { remove_keyboard: true };
