import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import type { UndanganProps } from '@/lib/undangan-props';
import { contohProps, MUSIK_DEMO } from '@/app/(publik)/u/_template/contoh';
import { daftarTerdaftar } from '@/app/(publik)/u/_template/index';
import { propsDemoBoarding } from '@/app/(publik)/u/_template/boarding-pass/demo';
import { propsDemoDiorama } from '@/app/(publik)/u/_template/diorama-kertas/demo';
import { propsDemoGaleri } from '@/app/(publik)/u/_template/galeri-seni/demo';
import { propsDemoMajalah } from '@/app/(publik)/u/_template/sampul-majalah/demo';
import { propsDemoPoster } from '@/app/(publik)/u/_template/poster-tur/demo';
import { propsDemoPepadun } from '@/app/(publik)/u/_template/lampung/demo';
import { KODE_ADAT, KODE_LARIS, KODE_PESTA, KODE_TAMAN, propsDemoAdat } from '@/app/(publik)/u/_template/adat/demo';
import { KODE_HTML, propsDemoHtml } from '@/app/(publik)/u/_template/html/demo';
import '@/app/(publik)/u/_template/daftar';

/* Demo publik template React dengan data contoh (tanpa DB), untuk tombol "Lihat template"
   di katalog beranda. Hanya template yang terdaftar di registry yang bisa dibuka.

   Foto contoh dikosongkan: placeholder ikon terlihat aneh di bingkai foto, sedangkan tiap
   template sudah punya tampilan cadangan yang rapi bila foto belum diunggah. Tanpa tamu,
   form RSVP/ucapan otomatis terkunci, jadi demo tidak bisa mengirim apa pun.

   Boarding Pass, Bunga, Prosesi Jawa, Cat Air, Taman Sari, Poster Tur, Galeri Seni, Sampul Majalah, Lampung Pepadun, Diorama Kertas, seri adat (KODE_ADAT), seri taman (KODE_TAMAN), seri pesta (KODE_PESTA), dan seri laris (KODE_LARIS) memakai data demo sendiri: foto, dan tamu contoh dalam mode pratinjau supaya
   hasil RSVP (cap, pita buket, dawet) bisa dicoba tanpa mengirim data. */

const PAKAI_TAMU = new Set(['boarding-pass', 'bunga', 'jawa', 'cat-air', 'taman-sari']);

/* Template yang menampilkan nama dari `?to=` (landing page mengirim nama ketikan pengunjung).
   Sisanya tetap memakai data umum tanpa tamu. */
const TERIMA_NAMA = new Set(['pagelaran-wayang']);

type Params = { params: Promise<{ kode: string }>; searchParams: Promise<{ to?: string | string[] }> };

function namaDari(to: string | string[] | undefined): string {
  return (typeof to === 'string' ? to : '').replace(/\s+/g, ' ').trim().slice(0, 40);
}

const pakaiNama = (p: UndanganProps, nama: string): UndanganProps => (nama && p.tamu ? { ...p, tamu: { ...p.tamu, nama } } : p);

function cari(kode: string) {
  return daftarTerdaftar().find((t) => t.kode === kode) ?? null;
}

export async function generateMetadata({ params }: Pick<Params, 'params'>): Promise<Metadata> {
  const t = cari((await params).kode);
  return {
    title: t ? `Demo ${t.nama} — Nusainvite` : 'Demo tidak ditemukan',
    robots: { index: false, follow: false },
  };
}

export default async function HalamanDemo({ params, searchParams }: Params) {
  const t = cari((await params).kode);
  if (!t) notFound();
  const nama = namaDari((await searchParams).to);

  if (t.kode === 'poster-tur') return <t.Komponen {...pakaiNama(propsDemoPoster(), nama)} />;
  if (t.kode === 'sampul-majalah') return <t.Komponen {...pakaiNama(propsDemoMajalah(), nama)} />;
  if (t.kode === 'lampung-pepadun') return <t.Komponen {...pakaiNama(propsDemoPepadun(), nama)} />;
  if (([...KODE_ADAT, ...KODE_TAMAN, ...KODE_PESTA, ...KODE_LARIS] as string[]).includes(t.kode)) return <t.Komponen {...pakaiNama(propsDemoAdat(t.kode), nama)} />;
  if ((KODE_HTML as readonly string[]).includes(t.kode)) return <t.Komponen {...pakaiNama(propsDemoHtml(), nama)} />;
  if (t.kode === 'diorama-kertas') return <t.Komponen {...pakaiNama(propsDemoDiorama(), nama)} />;
  if (t.kode === 'galeri-seni') return <t.Komponen {...pakaiNama(propsDemoGaleri(), nama)} />;
  if (PAKAI_TAMU.has(t.kode) || (nama && TERIMA_NAMA.has(t.kode))) return <t.Komponen {...pakaiNama(propsDemoBoarding(), nama)} />;

  const p = contohProps({ tamu: false, lengkap: true });
  p.acara = {
    ...p.acara,
    fotoSampul: '',
    fotoMempelai1: '',
    fotoMempelai2: '',
    galeri: [],
    galeriKeterangan: [],
    qrisPath: '',
  };
  p.tautan = { ...p.tautan, musik: MUSIK_DEMO };
  return <t.Komponen {...p} />;
}
