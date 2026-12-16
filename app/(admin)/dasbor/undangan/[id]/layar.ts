import type { KeadaanEditor, Langkah } from '@/lib/acara-dasbor';

/* Editor satu acara (docs/ux/dashboard-admin.md, T2). Tanpa ?tab= tampil ringkasan:
   kepala + aksi berikutnya, langkah "Isi undangan" bercentang, dan kartu "Kelola tamu".
   ?tab=<layar> membuka satu layar isian. Nama parameter tetap `tab` karena route unggah,
   kirim-pratinjau, tamu, dan petugas mengarahkan balik dengan ?tab=. */
export const LAYAR = {
  mempelai: 'Mempelai',
  acara: 'Acara & sesi',
  galeri: 'Galeri',
  amplop: 'Amplop',
  musik: 'Musik',
  persetujuan: 'Pratinjau & ACC',
  terbit: 'Terbit',
  alamat: 'Alamat undangan',
  template: 'Template',
  tamu: 'Tamu',
  petugas: 'Petugas',
  ucapan: 'Ucapan',
} as const;
export type Layar = keyof typeof LAYAR;

export const LANGKAH_EDITOR: { kunci: Langkah; layar: Layar; wajib: boolean }[] = [
  { kunci: 'mempelai', layar: 'mempelai', wajib: true },
  { kunci: 'acara', layar: 'acara', wajib: true },
  { kunci: 'galeri', layar: 'galeri', wajib: false },
  { kunci: 'amplop', layar: 'amplop', wajib: false },
  { kunci: 'musik', layar: 'musik', wajib: false },
  { kunci: 'acc', layar: 'persetujuan', wajib: true },
  { kunci: 'terbit', layar: 'terbit', wajib: true },
];

export const TEKS_ACC: Record<KeadaanEditor['persetujuan'], string> = {
  belum: 'Pratinjau belum dikirim ke klien',
  menunggu: 'Menunggu ACC klien',
  revisi: 'Klien minta revisi',
  disetujui: 'Disetujui klien',
  berubah: 'Isi berubah sejak pratinjau, perlu ACC ulang',
};
