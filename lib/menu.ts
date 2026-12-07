/* Menu bot bertingkat: menu utama → submenu → perintah.
   Semua tombol inline (callback_data), supaya tidak menutupi keyboard HP. */

export type ItemMenu = { label: string; perintah?: string; grup?: string };
export type GrupMenu = { id: string; label: string; items: ItemMenu[] };

/* Submenu dikosongkan: layanan dikerjakan admin, klien hanya perlu beberapa tombol langsung.
   Struktur dipertahankan supaya tombol nav:<grup> lama tetap kembali ke menu utama tanpa error. */
export const GRUP: Record<string, GrupMenu> = {};

export type PeranMenu = 'admin' | 'klien' | 'petugas' | 'tamu';

/* Tamu: calon klien. Tamu yang belum punya pesanan hanya melihat 3 tombol jualan
   (contoh, paket, tanya admin) — menu besar baru muncul kalau dia sudah punya pesanan. */
export const MENU_UTAMA: Record<PeranMenu, ItemMenu[][]> = {
  klien: [
    [{ label: '📊 Rekap', perintah: '/rekap' }, { label: '🔗 Link tamu', perintah: '/link' }],
    [{ label: '👁 Pratinjau', perintah: '/pratinjau' }, { label: '💬 Hubungi admin', perintah: '/hubungi' }],
    [{ label: '🔔 Pengingat', perintah: '/pengingat' }, { label: '🔕 Notifikasi', perintah: '/notif' }],
    [{ label: '📦 Status', perintah: '/status' }, { label: '❓ Bantuan', perintah: '/bantuan' }],
  ],
  admin: [
    [{ label: '🧾 Pesanan', perintah: '/pesanan' }, { label: '📅 Acara aktif', perintah: '/acara' }],
    [{ label: '🔑 Masuk dashboard', perintah: '/masuk' }, { label: '❓ Bantuan', perintah: '/bantuan' }],
  ],
  petugas: [
    [{ label: '🔑 Masuk halaman check-in', perintah: '/masuk' }],
    [{ label: '❓ Bantuan', perintah: '/bantuan' }],
  ],
  tamu: [
    [{ label: '👀 Lihat contoh', perintah: '/contoh' }, { label: '💰 Paket & harga', perintah: '/template' }],
    [{ label: '💬 Tanya admin', perintah: '/tanya' }, { label: '📦 Status pesanan', perintah: '/status' }],
  ],
};

/* Tamu tanpa pesanan aktif: cukup 3 tombol jualan, sisanya muncul setelah ada pesanan. */
export const MENU_RINGKAS: ItemMenu[][] = [
  [{ label: '👀 Lihat contoh', perintah: '/contoh' }, { label: '💰 Paket & harga', perintah: '/template' }],
  [{ label: '💬 Tanya admin', perintah: '/tanya' }],
];
const TOMBOL_STATUS: ItemMenu = { label: '📦 Status pesanan', perintah: '/status' };

/* Tombol tambahan yang bergantung keadaan pengguna. */
export type OpsiMenu = {
  bayar?: boolean;              // ada pesanan belum lunas
  pesanLagi?: boolean;          // klien yang acara terakhirnya sudah selesai
  uji?: 'keKlien' | 'keAdmin';  // hanya bila ALLOW_TEST_MODE=1 dan pengirimnya admin asli
};
const TOMBOL_BAYAR: ItemMenu = { label: '💳 Bayar', perintah: '/bayar' };
const TOMBOL_PESAN_LAGI: ItemMenu = { label: '🖼 Pesan acara baru', perintah: '/template' };
const TOMBOL_UJI = {
  keKlien: { label: '🧪 Mode klien', perintah: '/modeklien' },
  keAdmin: { label: '🧪 Kembali ke admin', perintah: '/modeadmin' },
} satisfies Record<string, ItemMenu>;

/* Tombol kecil di bawah balasan biasa: memanggil menu sebagai pesan baru. */
export const MENU_KECIL = { inline_keyboard: [[{ text: '« Menu', callback_data: 'nav:baru' }]] };

function tombol(i: ItemMenu) {
  const cb = i.grup ? `nav:${i.grup}` : i.perintah ? `menu:${i.perintah}` : 'noop';
  return { text: i.label, callback_data: cb };
}

export function menuUtama(peran: PeranMenu, opsi: OpsiMenu = {}) {
  /* Menu ringkas untuk orang yang belum punya acara berjalan: tamu (calon klien) dan
     klien yang acaranya sudah selesai / belum pernah ada. Menu penuh hanya saat ada
     acara yang perlu dikelola, supaya tombolnya tidak jadi tembok. */
  const ringkas = (peran === 'tamu' && !opsi.bayar) || (peran === 'klien' && opsi.pesanLagi);
  const baris = (ringkas ? MENU_RINGKAS : MENU_UTAMA[peran]).map((b) => [...b]);
  if (peran === 'tamu' && opsi.bayar) baris[0].push(TOMBOL_BAYAR);
  if (peran === 'klien' && (opsi.pesanLagi || opsi.bayar)) {
    baris.push([...(opsi.pesanLagi ? [TOMBOL_PESAN_LAGI] : []), ...(opsi.bayar ? [TOMBOL_BAYAR] : [])]);
  }
  if (ringkas) baris.push([TOMBOL_STATUS, { label: '❓ Bantuan', perintah: '/bantuan' }]);
  if (opsi.uji) baris.push([TOMBOL_UJI[opsi.uji]]);
  return { inline_keyboard: baris.map((b) => b.map(tombol)) };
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
      { label: '💳 Pesan', perintah: '/template' },
      TOMBOL_BAYAR,
      TOMBOL_PESAN_LAGI,
    ])
    .filter((i): i is ItemMenu & { perintah: string } => Boolean(i.perintah))
    .map((i) => [i.label, i.perintah] as const),
);

export function perintahDariMenu(teks: string): string | null {
  return PETA.get(teks.trim()) ?? null;
}

/* Dipakai sekali untuk membersihkan keyboard tombol lama di klien Telegram. */
export const HAPUS_KEYBOARD = { remove_keyboard: true };
