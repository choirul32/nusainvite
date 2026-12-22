import type { UndanganProps } from '../../../../../lib/undangan-props.ts';
import { sesiTerdekat } from '../layar.ts';
import { bagianWaktu, jamTitik, labelZona, tanggalPanjang, tanggalPendek } from '../tiket-konser/format.ts';
import { susun } from '../popup-jawa/susun.ts';
import type { DataHalaman, DataSesi } from '../popup-jawa/tipe.ts';

/* Data template Pagelaran Wayang. Bagian umum (mempelai, RSVP, ucapan, kado, galeri) memakai
   susun() milik Pop-up Jawa; di sini hanya tambahan khas panggung: empat keterangan babak dari
   Kisah dasbor, ringkasan acara di pendopo (hari + pasaran Jawa), dan daftar waktu mulai. */

export type Babak = { tahun: string; judul: string; teks: string };

export type WaktuPanggung = { nama: string; jam: string; tanggal: string };

export type DataPanggung = {
  /** "Sabtu Legi, 29 Mei 2027" */
  hari: string;
  waktu: WaktuPanggung[];
  lokasi: string;
  zona: string;
  peta: string;
  kalender: DataSesi | null;
};

export type DataWayang = DataHalaman & {
  babak: Babak[];
  panggung: DataPanggung | null;
  mulai: string[];
  sekarangIso: string;
};

/** Dipakai bila Kisah dasbor kurang dari empat momen. Netral, tanpa nama atau tempat. */
export const BABAK_UMUM: readonly Babak[] = [
  { tahun: '', judul: 'Dua jalan bertemu', teks: 'Dua jalan yang semula berbeda, pelan-pelan bertemu di satu tempat.' },
  { tahun: '', judul: 'Saling mengenal', teks: 'Dari obrolan kecil tumbuh rasa percaya yang tidak tergesa-gesa.' },
  { tahun: '', judul: 'Satu payung', teks: 'Hujan dan terik dilalui berdua, di bawah satu payung.' },
  { tahun: '', judul: 'Sebuah janji', teks: 'Di hadapan dua keluarga, sebuah janji diucapkan.' },
];

const PASARAN = ['Legi', 'Pahing', 'Pon', 'Wage', 'Kliwon'];

/** Pasaran Jawa untuk tanggal kalender (tahun, bulan 1-12, hari). Patokan: 17 Agustus 1945 = Jumat Legi. */
export function pasaran(th: number, bl: number, tg: number): string {
  const hari = Math.round((Date.UTC(th, bl - 1, tg) - Date.UTC(1945, 7, 17)) / 864e5);
  return PASARAN[((hari % 5) + 5) % 5];
}

/** Empat keterangan babak: momen Kisah 1-4, sisanya kalimat umum. */
export function susunBabak(kisah: { tahun: string; judul: string; teks: string }[]): Babak[] {
  return BABAK_UMUM.map((umum, i) => {
    const k = kisah[i];
    if (!k || !(k.judul.trim() || k.teks.trim())) return umum;
    return { tahun: k.tahun.trim(), judul: k.judul.trim() || umum.judul, teks: k.teks.trim() };
  });
}

type Sesi = UndanganProps['sesi'][number];

/** "Sabtu, 29 Mei 2027" -> "Sabtu Legi, 29 Mei 2027". */
export function hariPasaran(s: Sesi): string {
  const teks = tanggalPanjang(s);
  const b = bagianWaktu(s);
  if (!b || !teks.includes(', ')) return teks;
  return teks.replace(', ', ` ${pasaran(Number(b.th), b.bl, Number(b.tg))}, `);
}

export function susunWayang(p: UndanganProps): DataWayang {
  const dasar = susun(p);
  const utama = sesiTerdekat(p.sesi, new Date(p.sekarangIso)) ?? p.sesi[0];
  const tglUtama = utama ? tanggalPendek(utama) : '';
  const lokasi = utama?.lokasi.trim() ?? '';
  const mapsUrl = p.acara.mapsUrl.trim();
  const panggung: DataPanggung | null = utama
    ? {
        hari: hariPasaran(utama),
        waktu: p.sesi.slice(0, 3).map((s) => ({
          nama: s.nama, jam: jamTitik(s), tanggal: tanggalPendek(s) === tglUtama ? '' : tanggalPendek(s),
        })),
        lokasi,
        zona: labelZona(utama.zona),
        peta: mapsUrl || (lokasi ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(lokasi)}` : ''),
        kalender: dasar.acara?.sesi.find((s) => s.id === utama.id) ?? null,
      }
    : null;
  return {
    ...dasar,
    babak: susunBabak(p.acara.kisah ?? []),
    panggung,
    mulai: p.sesi.map((s) => s.mulai),
    sekarangIso: p.sekarangIso,
  };
}
