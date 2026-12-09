import type { ReactNode } from 'react';
import type { MotionValue, Variants } from 'motion/react';
import type { Acara, Sesi } from '@/lib/undangan';

/* Kontrak antara komponen induk tema Biru Senja dan layar-layarnya.
   Induk memegang state (halaman aktif, RSVP, musik, galeri); tiap layar hanya
   menerima nilai yang dibutuhkannya lewat satu objek ini. */

export type Props = {
  token: string;
  guest: { nama: string; kategori: string; kuota: number; qrToken: string | null };
  acara: Acara;
  sesi: Sesi[];
  rsvp: Record<string, { status: 'hadir' | 'tidak'; jumlah: number }>;
  statusRsvp?: string;
  kadaluarsa: boolean;
  hadir: boolean;
  waktu: Record<string, string>;
  batasTeks: string | null;
  musikUrl: string | null;
  musikLabel: string;
  slug: string | null;
  ucapan: { id: string; nama: string; pesan: string; waktu: string }[];
  aksiUcapan: { aksi: string; kunci: string } | null;
  statusUcapan?: string;
  pratinjau?: boolean;
  pratinjauToken?: string;
  urlFoto?: (slot: string, n?: number) => string;
  urlQr?: string | null;
  /** Basis URL foto, mis. /{slug}/to/{token} atau /p/{token}. */
  dasarFoto?: string;
};

export type Konteks = {
  acara: Acara;
  guest: Props['guest'];
  sesi: Sesi[];
  rsvp: Props['rsvp'];
  waktu: Record<string, string>;
  batasTeks: string | null;
  token: string;
  slug: string | null;
  nama: string;
  ucapan: Props['ucapan'];
  aksiUcapan: Props['aksiUcapan'];
  statusUcapan?: string;
  /** true di halaman pratinjau klien; form tidak boleh mengirim. */
  pratinjau?: boolean;
  sesi1?: Sesi;
  sesi2?: Sesi;
  kodeSesi: (nama?: string) => string;
  urlFoto: (slot: string | number) => string;
  urlQr: string | null;
  kurangi: boolean;
  muncul: Variants;
  wadah: Variants;
  hadir: boolean;
  kadaluarsa: boolean;
  kirim: boolean;
  hasilRsvp: { ok: boolean; teks: string } | null;
  kirimRsvp: (e: React.FormEvent<HTMLFormElement>) => void;
  salinRekening: (teks: string) => void;
  tersalin: boolean;
  setFoto: (i: number | null, asal?: AsalFoto | null) => void;
  keHalaman: (i: number) => void;
  indeksRsvp: number;
  /** Indeks layar ucapan; null bila layar itu tidak dirender. */
  indeksUcapan: number | null;
  miringTiket: (e: React.PointerEvent<HTMLElement>) => void;
  lepasMiring: () => void;
  miringX: MotionValue<number>;
  miringY: MotionValue<number>;
};

export type LayarProps = { v: Konteks; aktif: boolean };

/** Kotak thumbnail saat lightbox dibuka, untuk animasi zoom dari posisi asal. */
export type AsalFoto = { x: number; y: number; width: number; height: number };

export type IsiHalaman = { kunci: string; judul: string; isi: ReactNode };
