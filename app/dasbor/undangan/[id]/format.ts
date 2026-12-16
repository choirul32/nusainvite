import type { KonfigurasiAcara } from '@/lib/acara';

/* Fungsi bantu murni untuk form dashboard. Sengaja TIDAK memakai 'use client':
   server component memanggil fungsi-fungsi ini saat render, dan fungsi yang diekspor
   dari modul 'use client' menjadi client reference yang tidak boleh dipanggil di server. */

/** Nilai awal textarea/input dari jsonb yang bisa datang sebagai objek atau string. */
export function teks(v: unknown): string {
  return typeof v === 'string' ? v : '';
}

export function nilaiMempelai(k: KonfigurasiAcara, no: 1 | 2) {
  const m = no === 1 ? k.mempelai1 : k.mempelai2;
  return { nama: m?.nama || '', ortu: m?.ortu || '', ig: m?.ig || '' };
}

/* Satu implementasi ada di lib/waktu.ts (isoKeInputWib) supaya form dashboard dan
   form lain tidak menggeser jam dengan cara berbeda. */
export { isoKeInputWib as nilaiWaktuWib } from '@/lib/waktu';

/* Waktu lengkap untuk daftar (ucapan, revisi). Sebelumnya fungsi ini disalin identik
   di TabUcapan dan TabPersetujuan. */
export function waktuLengkap(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Jakarta' });
}
/** Hasil aksi simpan editor: dibaca FormSimpan lalu ditampilkan sebagai toast. */
export type Hasil = { ok: boolean; pesan: string };

export const rupiah = (n: number | null) => (n == null ? '—' : 'Rp' + n.toLocaleString('id-ID'));
export const tanggal = (iso: string) =>
  new Date(iso).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Jakarta' });

/** "Sabtu, 20 Februari 2027" untuk penanda {tanggal} di pesan WhatsApp. */
export function tanggalPanjang(iso: string, zona: string): string {
  try {
    return new Intl.DateTimeFormat('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: zona || 'Asia/Jakarta' })
      .format(new Date(String(iso).trim().replace(' ', 'T').replace(/([+-]\d{2})$/, '$1:00')));
  } catch {
    return '';
  }
}
