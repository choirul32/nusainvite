/* Menu bot bertingkat: menu utama → submenu → perintah.
   Semua tombol inline (callback_data), supaya tidak menutupi keyboard HP. */

export type ItemMenu = { label: string; perintah?: string; grup?: string };
export type GrupMenu = { id: string; label: string; items: ItemMenu[] };

/* Submenu dikosongkan: layanan dikerjakan admin, klien hanya perlu beberapa tombol langsung.
   Struktur dipertahankan supaya tombol nav:<grup> lama tetap kembali ke menu utama tanpa error. */
export const GRUP: Record<string, GrupMenu> = {};

export type PeranMenu = 'admin' | 'klien' | 'petugas' | 'tamu';

export const MENU_UTAMA: Record<PeranMenu, ItemMenu[][]> = {
  klien: [
    [{ label: '📊 Rekap', perintah: '/rekap' }, { label: '🔗 Link tamu', perintah: '/link' }],
    [{ label: '🔔 Pengingat', perintah: '/pengingat' }, { label: '🔕 Notifikasi', perintah: '/notif' }],
    [{ label: '📦 Status', perintah: '/status' }, { label: '❓ Bantuan', perintah: '/bantuan' }],
  ],
  admin: [
    [{ label: '🧾 Pesanan', perintah: '/pesanan' }, { label: '🔑 Masuk dashboard', perintah: '/masuk' }],
    [{ label: '❓ Bantuan', perintah: '/bantuan' }],
  ],
  petugas: [
    [{ label: '🔑 Masuk halaman check-in', perintah: '/masuk' }],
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

export function menuUtama(peran: PeranMenu) {
  return { inline_keyboard: MENU_UTAMA[peran].map((baris) => baris.map(tombol)) };
}

export function submenu(grupId: string) {
  const g = GRUP[grupId];
  if (!g) return menuUtama('klien');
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
      { label: '📅 Tambah sesi', perintah: '/sesi' },
      { label: '✉️ Terbit', perintah: '/terbit' },
      { label: '✉️ Terbitkan undangan', perintah: '/terbit' },
      { label: '📋 Daftar tamu', perintah: '/tamu' },
      { label: '🎨 Tema', perintah: '/tema' },
      { label: '🎨 Ganti tema', perintah: '/tema' },
      { label: '🔔 Notifikasi', perintah: '/notif' },
      { label: '🔕 Notifikasi & rekap', perintah: '/notif' },
      { label: '🔔 Pengingat tamu', perintah: '/pengingat' },
      { label: '👤 Petugas', perintah: '/petugas' },
      { label: '🖼 Template', perintah: '/template' },
      { label: '🔑 Masuk dashboard', perintah: '/masuk' },
    ])
    .filter((i): i is ItemMenu & { perintah: string } => Boolean(i.perintah))
    .map((i) => [i.label, i.perintah] as const),
);

export function perintahDariMenu(teks: string): string | null {
  return PETA.get(teks.trim()) ?? null;
}

/* Dipakai sekali untuk membersihkan keyboard tombol lama di klien Telegram. */
export const HAPUS_KEYBOARD = { remove_keyboard: true };
