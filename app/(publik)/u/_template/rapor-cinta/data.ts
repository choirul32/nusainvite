import type { UndanganProps } from '../../../../../lib/undangan-props.ts';
import { bacaStiker, jepitStiker, JENIS_STIKER, type Stiker } from '../../../../../lib/stiker.ts';
import { sesiTerdekat } from '../layar.ts';
import { bagianWaktu, tanggalPanjang } from '../tiket-konser/format.ts';
import { susun } from '../popup-jawa/susun.ts';
import type { DataHalaman, DataOrang } from '../popup-jawa/tipe.ts';

/* Data template Rapor Cinta. Bagian umum memakai susun() milik Pop-up Jawa; di sini hanya tambahan
   khas rapor: ilustrasi siswa, bab buku pelajaran, soal ulangan, dan stiker ucapan. */

const GAMBAR = '/rapor-cinta/gambar';

export type Siswa = DataOrang & { dulu: string; sekarang: string };
export type Bab = { kelas: string; judul: string; teks: string; gambar: string };
export type Soal = { teks: string; gambar: string; pilihan: string[]; jawab: number };
export type UcapanStiker = { id: string; nama: string; pesan: string; waktu: string; stiker: Stiker };

export type DataRapor = Omit<DataHalaman, 'mempelai'> & {
  /** "Sabtu, 12 Juni 2027"; kosong bila belum ada sesi. */
  tanggal: string;
  siswa: [Siswa, Siswa];
  bab: Bab[];
  soal: Soal[];
  stiker: UcapanStiker[];
};

type Jenis = 'p' | 'l';
type Sesi = Pick<UndanganProps['sesi'][number], 'nama' | 'mulai' | 'zona' | 'lokasi'>;
type Momen = { tahun: string; judul: string; teks: string };

/** Dari isian orang tua ("Putri kedua dari ..."): kata pertama yang cocok menentukan. */
export function tebakJenis(ortu: string): Jenis | null {
  const m = /\b(putri|putra|anak perempuan|anak laki-laki)\b/i.exec(ortu)?.[1].toLowerCase();
  if (!m) return null;
  return m === 'putri' || m === 'anak perempuan' ? 'p' : 'l';
}

/** Jenis ilustrasi kedua mempelai. Yang tidak terbaca memakai kebalikan pasangannya. */
export function jenisPasangan(ortu1: string, ortu2: string): [Jenis, Jenis] {
  const a = tebakJenis(ortu1);
  const b = tebakJenis(ortu2);
  const lawan = (j: Jenis): Jenis => (j === 'p' ? 'l' : 'p');
  const satu = a ?? (b ? lawan(b) : 'p');
  return [satu, b ?? lawan(satu)];
}

const ADEGAN = ['sekolah', 'kantin', 'sepeda', 'layang', 'wisuda'];

/** Momen kosong dilewati; bab terakhir memakai gambar cincin bila ada lebih dari satu bab. */
export function susunBab(kisah: Momen[]): Bab[] {
  const isi = kisah.filter((k) => k.judul.trim() || k.teks.trim());
  return isi.map((k, i) => ({
    kelas: [`Bab ${i + 1}`, k.tahun.trim()].filter(Boolean).join(' · '),
    judul: k.judul.trim(), teks: k.teks.trim(),
    gambar: `${GAMBAR}/adegan-${i > 0 && i === isi.length - 1 ? 'cincin' : ADEGAN[i % ADEGAN.length]}.webp`,
  }));
}

/** Tanggal sesi digeser beberapa hari, dengan format yang sama dengan jawaban benar. */
function geserTanggal(s: Sesi, hari: number): string {
  const b = bagianWaktu(s)!;
  return tanggalPanjang({ mulai: new Date(Date.UTC(Number(b.th), b.bl - 1, Number(b.tg) + hari, 3)).toISOString(), zona: s.zona });
}

/** Ulangan harian: tanggal, tahun momen kisah, lalu tempat. Soal tanpa data dilewati. */
export function susunSoal(pasangan: string, utama: Sesi | undefined, kisah: Momen[]): Soal[] {
  const mentah: { teks: string; adegan: string; benar: string; salah: [string, string] }[] = [];
  const waktu = utama && bagianWaktu(utama);
  if (utama && waktu) {
    mentah.push({
      teks: `Kapan ${pasangan} naik kelas ke pelaminan?`, adegan: 'sekolah',
      benar: tanggalPanjang(utama), salah: [geserTanggal(utama, -7), geserTanggal(utama, 14)],
    });
  }
  const momen = kisah.find((k) => k.judul.trim() && /\b(19|20)\d{2}\b/.test(k.tahun));
  if (momen) {
    const th = Number(/\b(19|20)\d{2}\b/.exec(momen.tahun)![0]);
    const lain = waktu && th + 1 > Number(waktu.th) ? th - 2 : th + 1;
    mentah.push({
      teks: `Tahun berapa momen “${momen.judul.trim()}”?`, adegan: 'sepeda',
      benar: String(th), salah: [String(th - 1), String(lain)],
    });
  }
  const tempat = utama?.lokasi.split(/[,\n]/)[0].trim();
  if (utama && tempat) {
    mentah.push({
      teks: `Di mana ${utama.nama} digelar?`, adegan: 'kantin',
      benar: tempat, salah: ['Kantin sekolah', 'Lapangan upacara'],
    });
  }
  /* Letak jawaban benar tetap (bukan acak) supaya HTML server dan klien sama. */
  return mentah.map((m, i) => {
    const jawab = [1, 2, 0][i];
    const pilihan: string[] = [...m.salah];
    pilihan.splice(jawab, 0, m.benar);
    return { teks: m.teks, gambar: `${GAMBAR}/adegan-${m.adegan}.webp`, pilihan, jawab };
  });
}

export function nilaiHuruf(benar: number, jumlah: number): string {
  if (benar <= 0) return 'C';
  return ['A+', 'A', 'B'][jumlah - benar] ?? 'B';
}

/** Ucapan tanpa stiker (template lain, kiriman lama) mendapat stiker tetap dari id-nya. */
export function stikerDariId(id: string): Stiker {
  const n = Number(id) || 0;
  return {
    jenis: JENIS_STIKER[n % JENIS_STIKER.length],
    x: jepitStiker(12 + ((n * 0.7549) % 1) * 76),
    y: jepitStiker(12 + ((n * 0.5698) % 1) * 76),
  };
}

export function susunRapor(p: UndanganProps): DataRapor {
  const { mempelai, ...d } = susun(p);
  const utama = sesiTerdekat(p.sesi, new Date(p.sekarangIso)) ?? p.sesi[0];
  const jenis = jenisPasangan(mempelai[0].ortu, mempelai[1].ortu);
  const siswa = mempelai.map((o, i): Siswa => ({
    ...o, dulu: `${GAMBAR}/anak-${jenis[i]}.webp`, sekarang: o.foto ?? `${GAMBAR}/dewasa-${jenis[i]}.webp`,
  })) as [Siswa, Siswa];
  return {
    ...d,
    tanggal: utama && bagianWaktu(utama) ? tanggalPanjang(utama) : '',
    siswa,
    bab: susunBab(d.kisah),
    soal: susunSoal(d.penutup.pasangan, utama, d.kisah),
    stiker: p.ucapan.map((u) => ({
      id: u.id, nama: u.nama, pesan: u.pesan, waktu: u.waktu, stiker: bacaStiker(u.stiker) ?? stikerDariId(u.id),
    })),
  };
}
