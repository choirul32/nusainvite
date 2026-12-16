/* Pesan WhatsApp undangan dan pengingat (dashboard T3).
   Modul murni tanpa import Node supaya bisa dipakai server dan browser (tempel massal). */

export const PESAN_BAWAAN = `Kepada Yth. {nama},

Tanpa mengurangi rasa hormat, kami mengundang Bapak/Ibu/Saudara/i untuk hadir di acara pernikahan {pasangan} pada {tanggal}.

Undangan lengkap dan konfirmasi kehadiran:
{link}

Terima kasih.`;

export const PENGINGAT_BAWAAN = `Halo {nama}, kami masih menunggu konfirmasi kehadiran untuk acara pernikahan {pasangan} pada {tanggal}.

Mohon isi lewat tautan berikut ya:
{link}

Terima kasih.`;

export const PENANDA = ['{nama}', '{link}', '{tanggal}', '{pasangan}'] as const;

export type DataPesan = { nama: string; link: string; tanggal: string; pasangan: string };

/** Ganti {nama} {link} {tanggal} {pasangan}. Penanda lain dibiarkan apa adanya. */
export function isiPesan(template: string, d: DataPesan): string {
  return template.replace(/\{(nama|link|tanggal|pasangan)\}/gi, (_, k: string) => d[k.toLowerCase() as keyof DataPesan] ?? '');
}

/** Template kosong/spasi = pakai bawaan. Tanpa {link} ditolak: tamu tidak bisa membuka undangannya. */
export function cekTemplate(teks: string): { ok: true; nilai: string | null } | { ok: false; alasan: string } {
  const t = String(teks ?? '').replace(/\r\n/g, '\n').trim();
  if (!t) return { ok: true, nilai: null };
  if (t.length > 2000) return { ok: false, alasan: 'Pesan terlalu panjang (maks. 2000 huruf)' };
  if (!/\{link\}/i.test(t)) return { ok: false, alasan: 'Pesan harus memuat {link} supaya tamu bisa membuka undangannya' };
  return { ok: true, nilai: t };
}

/** Nomor HP Indonesia ke format WhatsApp (62…). '' bila kosong, null bila tidak valid. */
export function nomorWa(hp: string): string | null {
  const mentah = String(hp ?? '').trim();
  if (!mentah) return '';
  if (/[^\d\s()+.-]/.test(mentah)) return null;
  let n = mentah.replace(/\D/g, '');
  if (n.startsWith('0')) n = '62' + n.slice(1);
  else if (n.startsWith('8')) n = '62' + n;
  return /^\d{9,15}$/.test(n) ? n : null;
}

/** Tautan wa.me. Tanpa nomor, WhatsApp meminta admin memilih kontak. */
export function tautanWa(hp: string, teks: string): string {
  const n = nomorWa(hp);
  return `https://wa.me/${n || ''}?text=${encodeURIComponent(teks)}`;
}

/** Pesan WA ke klien berisi tautan pratinjau, untuk dikirim admin dari dasbor. */
export function pesanPratinjauKlien(tautan: string): string {
  return `Halo, pratinjau undangan Anda sudah siap. Silakan buka dan periksa nama, jadwal, lokasi, dan foto:
${tautan}

Kalau sudah benar, tekan Setuju. Kalau ada yang perlu diubah, tulis revisinya di halaman itu. Terima kasih.`;
}
