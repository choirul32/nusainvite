import type { UndanganProps } from '../../../../../lib/undangan-props.ts';
import { sesiTerdekat } from '../layar.ts';
import { tanggalPendek } from '../tiket-konser/format.ts';
import { tanggalSpasi } from '../surat-cinta/format.ts';
import { susun } from '../popup-jawa/susun.ts';
import type { DataHalaman } from '../popup-jawa/tipe.ts';

/* Data template Peta Petualangan. Bagian umum memakai susun() milik Pop-up Jawa; di sini hanya
   tambahan khas game: empat titik peta, bab kisah bergambar, kelangkaan relik, dan daftar stage. */

export type Titik = { label: string; judul: string; teks: string };
export type BabKisah = { nomor: string; judul: string; teks: string; gambar: string };
export type KunciStage = 'prolog' | 'karakter' | 'kisah' | 'lokasi' | 'relik' | 'rsvp' | 'peti' | 'guild' | 'tamat';
export type InfoStage = { kunci: KunciStage; nama: string; no: number };
export type Kelangkaan = 'legenda' | 'biasa' | 'langka' | 'epik';

export type DataPeta = DataHalaman & {
  /** "27.12.26" untuk kepala gulungan; kosong bila tanggal tidak terbaca. */
  versi: string;
  titik: Titik[];
  bab: BabKisah[];
  stage: InfoStage[];
  /** true bila tamu bisa mengirim RSVP, sehingga 10 XP terakhir disisakan untuk itu. */
  adaBonus: boolean;
};

type Momen = { tahun: string; judul: string; teks: string };

/** Dipakai bila Kisah dasbor kurang dari tiga momen. Netral, tanpa nama atau tempat. */
export const TITIK_UMUM: readonly Titik[] = [
  { label: 'START', judul: 'Titik awal', teks: 'Tempat dua petualang pertama kali dipertemukan.' },
  { label: 'JALAN', judul: 'Perjalanan bersama', teks: 'Misi kecil berbagi cerita yang tumbuh menjadi janji sehati.' },
  { label: 'JANJI', judul: 'Puncak janji', teks: 'Restu dua keluarga menjadi bekal menuju tujuan berikutnya.' },
];

const berisi = (k: Momen) => Boolean(k.judul.trim() || k.teks.trim());

/** Tiga titik dari Kisah (sisanya kalimat umum) + kastil hari-H. */
export function susunTitik(kisah: Momen[], hariH: string, lokasi: string): Titik[] {
  const isi = kisah.filter(berisi);
  const jalan = TITIK_UMUM.map((umum, i): Titik => {
    const k = isi[i];
    if (!k) return umum;
    return {
      /* Label di peta sempit; tahun yang panjang ("September 2021") cukup muncul di keterangan. */
      label: k.tahun.trim().length <= 8 && k.tahun.trim() ? k.tahun.trim() : /\b\d{4}\b/.exec(k.tahun)?.[0] ?? umum.label,
      judul: [k.tahun.trim(), k.judul.trim() || umum.judul].filter(Boolean).join(' · '),
      teks: k.teks.trim() || umum.teks,
    };
  });
  const tujuan = lokasi.trim() ? `Tujuan akhir: ${lokasi.trim()}` : 'Tujuan akhir petualangan ini';
  return [...jalan, {
    label: 'GOAL', judul: [hariH, 'Kastil Pelaminan'].filter(Boolean).join(' · '),
    teks: /[.!?]$/.test(tujuan) ? tujuan : `${tujuan}.`,
  }];
}

const ROMAWI = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'];

export function susunBab(kisah: Momen[]): BabKisah[] {
  return kisah.filter(berisi).map((k, i) => ({
    nomor: [`Bab ${ROMAWI[i] ?? i + 1}`, k.tahun.trim()].filter(Boolean).join(' · '),
    judul: k.judul.trim(), teks: k.teks.trim(),
    gambar: `/peta-petualangan/gambar/bab${(i % 4) + 1}.webp`,
  }));
}

const POLA: readonly Kelangkaan[] = ['biasa', 'langka', 'epik'];

/** Foto pertama legendaris, sesudahnya berputar biasa, langka, epik. */
export function kelangkaan(i: number): Kelangkaan {
  return i === 0 ? 'legenda' : POLA[(i - 1) % POLA.length];
}

/** XP 0-100: stage membagi rata 100 (atau 90 bila ada bonus RSVP). */
export function hitungXp(tercapai: number, jumlah: number, adaBonus: boolean, bonus: boolean): number {
  if (jumlah <= 0) return 0;
  const dariStage = Math.round((Math.min(tercapai, jumlah) / jumlah) * (adaBonus ? 90 : 100));
  return dariStage + (adaBonus && bonus ? 10 : 0);
}

export function susunPeta(p: UndanganProps): DataPeta {
  const d = susun(p);
  const utama = sesiTerdekat(p.sesi, new Date(p.sekarangIso)) ?? p.sesi[0];
  const bab = susunBab(d.kisah);
  const ada: [KunciStage, string, boolean][] = [
    ['prolog', 'Prolog', true],
    ['karakter', 'Karakter', true],
    ['kisah', 'Kisah', bab.length > 0],
    ['lokasi', 'Lokasi', d.acara !== null],
    ['relik', 'Relik', d.galeri.length > 0],
    ['rsvp', 'RSVP', d.rsvp !== null],
    ['peti', 'Peti', d.kado !== null],
    ['guild', 'Guild', d.ucapan !== null],
    ['tamat', 'Tamat', true],
  ];
  return {
    ...d,
    versi: tanggalSpasi(utama).replace(/\s/g, '').replace(/·/g, '.').replace(/\.\d\d(\d\d)$/, '.$1'),
    titik: susunTitik(d.kisah, utama ? tanggalPendek(utama) : '', utama?.lokasi ?? ''),
    bab,
    stage: ada.filter((x) => x[2]).map(([kunci, nama], i) => ({ kunci, nama, no: i + 1 })),
    adaBonus: d.rsvp !== null && (d.rsvp.pratinjau || (d.rsvp.bisaRsvp && d.rsvp.tokenRsvp !== null)),
  };
}
