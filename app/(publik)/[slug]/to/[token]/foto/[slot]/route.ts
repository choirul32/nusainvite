import { NextResponse } from 'next/server';
import { getDb, dbSiap } from '@/lib/db';
import { ambilPublik } from '@/lib/undangan-publik';
import { alirkanBerkas } from '@/lib/storage';
import { pathFotoSah } from '@/lib/unggah';

export const dynamic = 'force-dynamic';

/* Foto undangan pada rute publik. Slot: galeri (indeks angka) dan sampul/m1/m2/qris.
   Verifikasi slug + token dilakukan ambilPublik, jadi berkas tidak bisa ditebak. */
export async function GET(req: Request, { params }: { params: Promise<{ slug: string; token: string; slot: string }> }) {
  const { slug, token, slot } = await params;
  if (!dbSiap()) return new Response('', { status: 404 });

  const saya = decodeURIComponent(slot || '');
  const indeks = Number(saya);
  const namaSlot = { sampul: 'fotoSampul', m1: 'fotoMempelai1', m2: 'fotoMempelai2', p1: 'potongMempelai1', p2: 'potongMempelai2', qris: 'qrisPath' } as const;
  const dikenal = Object.hasOwn(namaSlot, saya);
  if (!dikenal && (!Number.isInteger(indeks) || indeks < 0)) return new Response('', { status: 404 });

  const h = await ambilPublik(await getDb(), slug, token).catch(() => null);
  if (!h) return new Response('', { status: 404 });

  const src = dikenal ? h.props.acara[namaSlot[saya as keyof typeof namaSlot]] : h.props.acara.galeri[indeks];
  if (!src) return new Response('', { status: 404 });
  if (pathFotoSah(src)) return alirkanBerkas(src, req.headers.get('range'));
  if (/^https:\/\//.test(src)) {
    return NextResponse.redirect(new URL(`/api/gambar?u=${encodeURIComponent(src)}`, req.url), 307);
  }
  return new Response('', { status: 404 });
}
