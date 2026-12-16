import { panggilBot, type OpsiKirim } from '../telegram-api.ts';
import type { PeranMenu } from '../menu.ts';

/* Daftar perintah "/" (tombol menu biru Telegram) per peran.
   Daftar tamu = bawaan untuk semua orang; peran lain dipasang per chat. */
type Perintah = { command: string; description: string };

export const PERINTAH: Record<PeranMenu, Perintah[]> = {
  tamu: [
    { command: 'start', description: 'Menu utama' },
    { command: 'contoh', description: 'Lihat contoh undangan' },
    { command: 'template', description: 'Paket & harga' },
    { command: 'tanya', description: 'Tanya admin' },
    { command: 'bayar', description: 'Cara bayar' },
    { command: 'status', description: 'Status pesanan' },
    { command: 'bantuan', description: 'Daftar perintah' },
  ],
  klien: [
    { command: 'start', description: 'Menu utama' },
    { command: 'rekap', description: 'Angka RSVP dan check-in' },
    { command: 'link', description: 'Tautan undangan tamu' },
    { command: 'pratinjau', description: 'Lihat pratinjau undangan' },
    { command: 'hubungi', description: 'Kirim pesan ke admin' },
    { command: 'pengingat', description: 'Teks untuk tamu yang belum jawab' },
    { command: 'notif', description: 'Atur notifikasi' },
    { command: 'status', description: 'Status pesanan' },
    { command: 'bantuan', description: 'Daftar perintah' },
  ],
  petugas: [
    { command: 'start', description: 'Menu utama' },
    { command: 'masuk', description: 'Kode masuk halaman check-in' },
    { command: 'bantuan', description: 'Daftar perintah' },
  ],
  admin: [
    { command: 'start', description: 'Menu utama' },
    { command: 'pesanan', description: 'Pesanan menunggu' },
    { command: 'acara', description: 'Acara aktif' },
    { command: 'lunas', description: 'Tandai lunas: /lunas NI-XXXXX' },
    { command: 'tolak', description: 'Batalkan: /tolak NI-XXXXX' },
    { command: 'masuk', description: 'Kode masuk dashboard' },
    { command: 'bantuan', description: 'Daftar perintah' },
  ],
};

const UJI_KLIEN = { command: 'modeklien', description: '🧪 Uji: jadi klien' };
const UJI_ADMIN = { command: 'modeadmin', description: '🧪 Uji: kembali admin' };
const UJI_RESET = { command: 'resetuji', description: '🧹 Uji: hapus acara & pesanan uji' };

/* Daftar untuk satu chat. uji: admin asli + ALLOW_TEST_MODE=1; modeKlien: sedang berperan klien. */
export function daftarPerintah(peran: PeranMenu, uji?: { modeKlien: boolean }): Perintah[] {
  if (!uji) return PERINTAH[peran];
  return uji.modeKlien ? [UJI_ADMIN, UJI_RESET, ...PERINTAH[peran]] : [UJI_KLIEN, UJI_RESET, ...PERINTAH[peran]];
}

/* Pasang daftar per chat. Peran tamu tanpa mode uji: hapus daftar khusus, kembali ke bawaan. */
export async function pasangPerintahChat(
  token: string,
  chatId: number,
  peran: PeranMenu,
  uji: { modeKlien: boolean } | undefined,
  opsi: OpsiKirim = {},
): Promise<boolean> {
  const scope = { type: 'chat', chat_id: chatId };
  const h = peran === 'tamu' && !uji
    ? await panggilBot(token, 'deleteMyCommands', { scope }, { ...opsi, maksPercobaan: 1 })
    : await panggilBot(token, 'setMyCommands', { scope, commands: daftarPerintah(peran, uji) }, { ...opsi, maksPercobaan: 1 });
  return Boolean(h?.ok);
}

export function pasangPerintahBawaan(token: string, opsi: OpsiKirim = {}) {
  return panggilBot(token, 'setMyCommands', { commands: PERINTAH.tamu }, opsi);
}
