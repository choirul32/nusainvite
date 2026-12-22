import type { UndanganProps } from '../../../../../lib/undangan-props.ts';
import { sesiTerdekat } from '../layar.ts';
import { bagianWaktu, jamTitik, labelZona, tanggalPanjang } from '../tiket-konser/format.ts';
import { susun } from '../popup-jawa/susun.ts';
import type { DataHalaman, DataKisah, DataOrang } from '../popup-jawa/tipe.ts';
import { jenisPasangan } from '../rapor-cinta/data.ts';

/* Data template Diorama Kertas. Bagian umum memakai susun() milik Pop-up Jawa; di sini hanya
   tambahan khas diorama: adegan lorong, nomor bab, serta ilustrasi kisah dan potret. */

const GAMBAR = '/diorama-kertas/gambar';

export type KunciAdegan = 'sampul' | 'ayat' | 'mempelai' | 'tanggal' | 'gerbang';
export type KunciBab = 'kisah' | 'acara' | 'galeri' | 'rsvp' | 'kasih' | 'doa';
export type InfoBab = { kunci: KunciBab; no: string; alt: boolean };
export type Momen = DataKisah & { gambar: string };
export type Potret = DataOrang & { gambar: string };
export type HariH = {
  hari: string;
  /** "27 Desember" */
  tanggal: string;
  /** "dua ribu dua puluh enam" */
  tahun: string;
  jadwal: { id: string; nama: string; jam: string }[];
  tempat: string;
};

export type DataDiorama = Omit<DataHalaman, 'mempelai' | 'kisah'> & {
  /** "Minggu, 27 Desember 2026"; kosong bila belum ada sesi. */
  tanggal: string;
  mempelai: [Potret, Potret];
  momen: Momen[];
  hariH: HariH | null;
  adegan: KunciAdegan[];
  bab: InfoBab[];
};

const SATUAN = ['', 'satu', 'dua', 'tiga', 'empat', 'lima', 'enam', 'tujuh', 'delapan', 'sembilan'];

/** Tahun 2000-2099 dengan huruf; di luar itu dikembalikan sebagai angka. */
export function tahunHuruf(th: string): string {
  const m = /^20(\d)(\d)$/.exec(th);
  if (!m) return th;
  const [p, s] = [Number(m[1]), Number(m[2])];
  const sisa = p === 0 ? SATUAN[s]
    : p === 1 ? (s === 0 ? 'sepuluh' : s === 1 ? 'sebelas' : `${SATUAN[s]} belas`)
      : `${SATUAN[p]} puluh ${SATUAN[s]}`;
  return `dua ribu ${sisa}`.trim();
}

/** Momen kosong dilewati; momen terakhir selalu gerbang bunga bila ada lebih dari satu. */
export function susunMomen(kisah: DataKisah[]): Momen[] {
  const isi = kisah.filter((k) => k.judul.trim() || k.teks.trim());
  const urut = ['kampus', 'sampul', 'keluarga'];
  return isi.map((k, i) => ({
    ...k, gambar: `${GAMBAR}/${i > 0 && i === isi.length - 1 ? 'gerbang' : urut[i % urut.length]}.webp`,
  }));
}

const ROMAWI = ['I', 'II', 'III', 'IV', 'V', 'VI'];

/** Bagian tanpa data dilewati, jadi nomor bab dan selang-seling latar ikut menyesuaikan. */
export function susunBab(ada: Record<KunciBab, boolean>): InfoBab[] {
  const urut: KunciBab[] = ['kisah', 'acara', 'galeri', 'rsvp', 'kasih', 'doa'];
  return urut.filter((k) => ada[k]).map((kunci, i) => ({ kunci, no: ROMAWI[i], alt: i % 2 === 1 }));
}

function susunHariH(p: UndanganProps): HariH | null {
  const utama = sesiTerdekat(p.sesi, new Date(p.sekarangIso)) ?? p.sesi[0];
  const waktu = utama && bagianWaktu(utama);
  if (!utama || !waktu) return null;
  const [hari, sisa = ''] = tanggalPanjang(utama).split(', ');
  return {
    hari, tanggal: sisa.replace(/\s*\d{4}$/, ''), tahun: tahunHuruf(waktu.th),
    jadwal: p.sesi.slice(0, 3).map((s) => ({ id: s.id, nama: s.nama, jam: `${jamTitik(s)} ${labelZona(s.zona)}`.trim() })),
    tempat: utama.lokasi.split('\n')[0].trim(),
  };
}

export function susunDiorama(p: UndanganProps): DataDiorama {
  const { mempelai, kisah, ...d } = susun(p);
  const jenis = jenisPasangan(mempelai[0].ortu, mempelai[1].ortu);
  const potret = mempelai.map((o, i): Potret => ({
    ...o, gambar: o.foto ?? `${GAMBAR}/${jenis[i] === 'p' ? 'nadya' : 'arka'}.webp`,
  })) as [Potret, Potret];
  const momen = susunMomen(kisah);
  const hariH = susunHariH(p);
  const adegan: KunciAdegan[] = ['sampul', ...(d.kutipan ? ['ayat' as const] : []), 'mempelai', ...(hariH ? ['tanggal' as const] : []), 'gerbang'];
  return {
    ...d, mempelai: potret, momen, hariH, adegan,
    tanggal: hariH ? `${hariH.hari}, ${hariH.tanggal} ${/\d{4}$/.exec(d.sampul.tanggal)?.[0] ?? ''}`.trim() : '',
    bab: susunBab({
      kisah: momen.length > 0, acara: Boolean(d.acara), galeri: d.galeri.length > 0,
      rsvp: Boolean(d.rsvp), kasih: Boolean(d.kado), doa: Boolean(d.ucapan),
    }),
  };
}
