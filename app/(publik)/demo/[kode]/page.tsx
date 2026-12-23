import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { contohProps, MUSIK_DEMO } from '@/app/(publik)/u/_template/contoh';
import { daftarTerdaftar } from '@/app/(publik)/u/_template/index';
import { propsDemoBoarding } from '@/app/(publik)/u/_template/boarding-pass/demo';
import { propsDemoDiorama } from '@/app/(publik)/u/_template/diorama-kertas/demo';
import { propsDemoGaleri } from '@/app/(publik)/u/_template/galeri-seni/demo';
import { propsDemoMajalah } from '@/app/(publik)/u/_template/sampul-majalah/demo';
import { propsDemoPoster } from '@/app/(publik)/u/_template/poster-tur/demo';
import '@/app/(publik)/u/_template/daftar';

/* Demo publik template React dengan data contoh (tanpa DB), untuk tombol "Lihat template"
   di katalog beranda. Hanya template yang terdaftar di registry yang bisa dibuka.

   Foto contoh dikosongkan: placeholder ikon terlihat aneh di bingkai foto, sedangkan tiap
   template sudah punya tampilan cadangan yang rapi bila foto belum diunggah. Tanpa tamu,
   form RSVP/ucapan otomatis terkunci, jadi demo tidak bisa mengirim apa pun.

   Boarding Pass, Bunga, Prosesi Jawa, Cat Air, Taman Sari, Poster Tur, Galeri Seni, Sampul Majalah, dan Diorama Kertas memakai data demo sendiri: foto, dan tamu contoh dalam mode pratinjau supaya
   hasil RSVP (cap, pita buket, dawet) bisa dicoba tanpa mengirim data. */

const PAKAI_TAMU = new Set(['boarding-pass', 'bunga', 'jawa', 'cat-air', 'taman-sari']);

type Params = { params: Promise<{ kode: string }> };

function cari(kode: string) {
  return daftarTerdaftar().find((t) => t.kode === kode) ?? null;
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const t = cari((await params).kode);
  return {
    title: t ? `Demo ${t.nama} — Nusainvite` : 'Demo tidak ditemukan',
    robots: { index: false, follow: false },
  };
}

export default async function HalamanDemo({ params }: Params) {
  const t = cari((await params).kode);
  if (!t) notFound();

  if (t.kode === 'poster-tur') return <t.Komponen {...propsDemoPoster()} />;
  if (t.kode === 'sampul-majalah') return <t.Komponen {...propsDemoMajalah()} />;
  if (t.kode === 'diorama-kertas') return <t.Komponen {...propsDemoDiorama()} />;
  if (t.kode === 'galeri-seni') return <t.Komponen {...propsDemoGaleri()} />;
  if (PAKAI_TAMU.has(t.kode)) return <t.Komponen {...propsDemoBoarding()} />;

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
