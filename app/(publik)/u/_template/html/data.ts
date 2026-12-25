import type { UndanganProps } from '../../../../../lib/undangan-props.ts';
import { sesiTerdekat } from '../layar.ts';
import type { DataAcara, DataKado, DataKisah, DataKutipan, DataRsvp, FotoGaleri } from '../popup-jawa/tipe.ts';
import { susun } from '../popup-jawa/susun.ts';

/* Data yang dikirim ke template HTML (public/prototipe/<kode>/index.html). Bentuknya polos dan diterjemahkan
   oleh public/prototipe/_bersama/dasar.js ke objek `D` milik halaman itu. */

/** Foto contoh bawaan prototipe: halaman memilih sendiri busana yang cocok dengan temanya. */
export const FOTO_CONTOH = '/prototipe/_bersama/foto/';

export type DataHtml = {
  tamu: string;
  nama1: string;
  nama2: string;
  tanggal: string;
  tanggalPendek: string;
  /** Sesi terdekat; null = semua sesi sudah lewat, hitung mundur disembunyikan. */
  mulai: string | null;
  kutipan: DataKutipan | null;
  mempelai: { nama: string; ortu: string; ig: string; inisial: string }[];
  /** Foto tanpa latar bila keduanya ada, kalau tidak foto biasa (diberi bingkai di peramban). */
  foto: { contoh: boolean; potong: [string, string] | null; biasa: [string | null, string | null]; sampul: string | null };
  acara: DataAcara | null;
  kisah: DataKisah[];
  galeri: FotoGaleri[];
  rsvp: DataRsvp | null;
  ucapan: { daftar: { nama: string; pesan: string; waktu: string }[]; token: string | null; slug: string | null } | null;
  kado: DataKado | null;
  penutup: string;
  turut: string[];
  musik: string | null;
  pratinjau: boolean;
};

const pendek = (iso: string | undefined, zona: string | undefined): string => {
  if (!iso) return '';
  const t = new Date(iso);
  if (Number.isNaN(t.getTime())) return '';
  const b = Object.fromEntries(new Intl.DateTimeFormat('id-ID', { day: '2-digit', month: '2-digit', year: 'numeric', timeZone: zona || 'Asia/Jakarta' }).formatToParts(t).map((x) => [x.type, x.value]));
  return `${b.day}.${b.month}.${b.year}`;
};

export function dataHtml(p: UndanganProps): DataHtml {
  const d = susun(p);
  const a = p.acara;
  const foto = p.tautan.foto;
  const depan = sesiTerdekat(p.sesi, new Date(p.sekarangIso));
  const utama = depan ?? p.sesi[0];
  const potong: [string, string] | null = a.potongMempelai1 && a.potongMempelai2 ? [foto('p1'), foto('p2')] : null;
  return {
    tamu: d.sampul.tamu, nama1: d.sampul.nama1, nama2: d.sampul.nama2,
    tanggal: d.acara?.sesi.find((s) => s.id === utama?.id)?.tanggal ?? '',
    tanggalPendek: pendek(utama?.mulai, utama?.zona),
    mulai: depan?.mulai ?? null,
    kutipan: d.kutipan,
    mempelai: d.mempelai.map(({ nama, ortu, ig, inisial }) => ({ nama, ortu, ig, inisial })),
    foto: { contoh: Boolean(potong?.[0].startsWith(FOTO_CONTOH)), potong, biasa: [d.mempelai[0].foto, d.mempelai[1].foto], sampul: a.fotoSampul ? foto('sampul') : null },
    acara: d.acara, kisah: d.kisah, galeri: d.galeri, rsvp: d.rsvp,
    ucapan: d.ucapan ? { daftar: d.ucapan.daftar.map(({ nama, pesan, waktu }) => ({ nama, pesan, waktu })), token: d.ucapan.tokenUcapan, slug: d.ucapan.slug } : null,
    kado: d.kado, penutup: d.penutup.kalimat, turut: d.penutup.turut,
    musik: p.tautan.musik, pratinjau: Boolean(p.pratinjau),
  };
}
