import { NextResponse } from 'next/server';
import { ambilUndangan } from '@/lib/undangan';
import { alirkanBerkas } from '@/lib/storage';
import { pathFotoSah } from '@/lib/unggah';
import { getDb, dbSiap } from '@/lib/db';

export const dynamic = 'force-dynamic';

const SLOT = { sampul: 'fotoSampul', m1: 'fotoMempelai1', m2: 'fotoMempelai2', qris: 'qrisPath' } as const;

/* Foto undangan (galeri: /foto/<indeks>; sampul & mempelai: /foto/sampul|m1|m2), hanya untuk
   pemegang link tamu yang sah. Foto unggahan dialirkan dari storage privat; foto lama berupa
   URL luar lewat proksi /api/gambar. */
export async function GET(req: Request, { params }: { params: Promise<{ token: string; n: string }> }) {
  const { token, n } = await params;
  const i = Number(n);
  const slot = Object.hasOwn(SLOT, n);
  if (!/^[A-Za-z0-9_-]{32,64}$/.test(token) || !dbSiap()) return new Response('', { status: 404 });
  if (!slot && (!Number.isInteger(i) || i < 0)) return new Response('', { status: 404 });
  const u = await ambilUndangan(await getDb(), token).catch(() => null);
  const src = slot ? u?.acara[SLOT[n as keyof typeof SLOT]] : u?.acara.galeri[i];
  if (!src) return new Response('', { status: 404 });
  if (pathFotoSah(src)) return alirkanBerkas(src, req.headers.get('range'));
  if (/^https:\/\//.test(src)) return NextResponse.redirect(new URL(`/api/gambar?u=${encodeURIComponent(src)}`, req.url), 307);
  return new Response('', { status: 404 });
}
