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

/** datetime-local butuh "YYYY-MM-DDTHH:mm" waktu WIB, bukan ISO UTC. */
export function nilaiWaktuWib(iso: string | null | undefined): string {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const wib = new Date(d.getTime() + 7 * 3600_000);
  return wib.toISOString().slice(0, 16);
}

/* Waktu lengkap untuk daftar (ucapan, revisi). Sebelumnya fungsi ini disalin identik
   di TabUcapan dan TabPersetujuan. */
export function waktuLengkap(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Jakarta' });
}