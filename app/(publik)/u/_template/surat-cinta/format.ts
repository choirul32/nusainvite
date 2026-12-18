import { bagianWaktu } from '../tiket-konser/format.ts';

/* Fungsi murni kecil untuk template Surat Cinta. Format tanggal/ICS lain dipakai dari
   ../tiket-konser/format (buatIcs, pecahDresscode, tanggalPanjang, jamTitik, labelZona). */

type Waktu = { mulai: string; zona: string };

const BULAN_PENDEK = ['JAN', 'FEB', 'MAR', 'APR', 'MEI', 'JUN', 'JUL', 'AGU', 'SEP', 'OKT', 'NOV', 'DES'];

/** "14 · 02 · 2027" untuk kepala surat di amplop; '' bila tanggal tidak terbaca. */
export function tanggalSpasi(s: Waktu | undefined): string {
  const b = s && bagianWaktu(s);
  return b ? `${b.tg} · ${String(b.bl).padStart(2, '0')} · ${b.th}` : '';
}

/** "14.02.2027" untuk teks melingkar cap pos; '' bila tidak terbaca. */
export function tanggalTitikPenuh(s: Waktu | undefined): string {
  const b = s && bagianWaktu(s);
  return b ? `${b.tg}.${String(b.bl).padStart(2, '0')}.${b.th}` : '';
}

/** Isi cap pos: {tanggal pendek "14 FEB", tahun "2027"}. */
export function isiCap(s: Waktu | undefined): { hari: string; tahun: string } {
  const b = s && bagianWaktu(s);
  return b ? { hari: `${Number(b.tg)} ${BULAN_PENDEK[b.bl - 1]}`, tahun: b.th } : { hari: '', tahun: '' };
}

/** Inisial pasangan untuk segel lilin: "N&B". */
export function inisialPasangan(nama1: string, nama2: string): string {
  const h = (n: string) => n.trim().charAt(0).toUpperCase() || '·';
  return `${h(nama1)}&${h(nama2)}`;
}

export function inisialNama(nama: string): string {
  return nama.trim().charAt(0).toUpperCase() || '·';
}

/** Akun Instagram tanpa "@" dan tanpa awalan URL; '' bila kosong. */
export function akunIg(ig: string): string {
  return ig.trim().replace(/^https?:\/\/(www\.)?instagram\.com\//i, '').replace(/^@/, '').replace(/\/.*$/, '');
}

function keDate(iso: string): Date {
  return new Date(String(iso).trim().replace(' ', 'T').replace(/([+-]\d{2})$/, '$1:00'));
}

function utcRingkas(d: Date): string {
  return d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
}

/** Tautan "tambah ke Google Calendar" untuk satu sesi (selesai = mulai + 2 jam, sama seperti .ics). */
export function tautanGoogleKalender(judul: string, mulaiIso: string, lokasi: string): string {
  const mulai = keDate(mulaiIso);
  if (Number.isNaN(mulai.getTime())) return '';
  const selesai = new Date(mulai.getTime() + 2 * 3_600_000);
  const tgl = `${utcRingkas(mulai)}/${utcRingkas(selesai)}`;
  return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(judul)}&dates=${encodeURIComponent(tgl)}&location=${encodeURIComponent(lokasi)}`;
}

/** Nama berkas aman dari judul: "Akad Nikah Nadira & Baskara" -> "akad-nikah-nadira-baskara". */
export function namaBerkas(judul: string): string {
  return judul.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'undangan';
}

/** Pecah nilai ms sisa menjadi hari/jam/menit/detik 2 digit. */
export function pecahSisa(ms: number): { hari: string; jam: string; menit: string; detik: string } {
  const d = Math.max(0, ms);
  const dua = (n: number) => String(n).padStart(2, '0');
  return {
    hari: dua(Math.floor(d / 864e5)),
    jam: dua(Math.floor(d / 36e5) % 24),
    menit: dua(Math.floor(d / 6e4) % 60),
    detik: dua(Math.floor(d / 1e3) % 60),
  };
}
