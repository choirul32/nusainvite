import type { ReactNode } from 'react';
import type { PropsBoarding } from './adapter.ts';

/* Kontrak antara kerangka Boarding Pass dan layar-layarnya. Kerangka memegang state
   (halaman aktif, RSVP, musik, galeri); tiap layar menerima satu objek ini. */

export type Props = PropsBoarding;

export type KunciHalaman = 'tiket' | 'paspor' | 'kisah' | 'jadwal' | 'rsvp' | 'kado' | 'ucapan';

export type Konteks = Props & {
  /** Nama pasangan untuk judul, mis. "Rani & Dimas". */
  nama: string;
  kode1: string;
  kode2: string;
  penerbangan: string;
  kurangi: boolean;
  kirim: boolean;
  hasilRsvp: { ok: boolean; teks: string } | null;
  kirimRsvp: (e: React.FormEvent<HTMLFormElement>) => void;
  /** Bertambah tiap RSVP hadir tersimpan; memicu cap dan pembukaan QR di tiket. */
  capKe: number;
  salinRekening: (teks: string) => void;
  tersalin: boolean;
  setFoto: (i: number | null, asal?: AsalFoto | null) => void;
  keHalaman: (kunci: KunciHalaman) => void;
  adaHalaman: (kunci: KunciHalaman) => boolean;
};

export type LayarProps = { v: Konteks; aktif: boolean };

/** Kotak thumbnail saat lightbox dibuka, untuk animasi zoom dari posisi asal. */
export type AsalFoto = { x: number; y: number; width: number; height: number };

export type IsiHalaman = { kunci: KunciHalaman; judul: string; isi: ReactNode };
