import { NextResponse } from 'next/server';
import { ambilUndangan } from '@/lib/undangan';
import { alirkanBerkas } from '@/lib/storage';
import { pathFotoSah } from '@/lib/unggah';
import { getDb, dbSiap } from '@/lib/db';

export const dynamic = 'force-dynamic';

/* Foto galeri undangan, hanya untuk pemegang link tamu yang sah. Foto yang diunggah dialirkan
   dari storage privat; foto lama berupa URL luar lewat proksi /api/gambar. */
export async function GET(req: Request, { params }: { params: Promise<{ token: string; n: string }> }) {
  const { token, n } = await params;
  const i = Number(n);
  if (!/^[A-Za-z0-9_-]{32,64}$/.test(token) || !Number.isInteger(i) || i < 0 || !dbSiap()) return new Response('', { status: 404 });
  const u = await ambilUndangan(await getDb(), token).catch(() => null);
  const src = u?.acara.galeri[i];
  if (!src) return new Response('', { status: 404 });
  if (pathFotoSah(src)) return alirkanBerkas(src, req.headers.get('range'));
  if (/^https:\/\//.test(src)) return NextResponse.redirect(new URL(`/api/gambar?u=${encodeURIComponent(src)}`, req.url), 307);
  return new Response('', { status: 404 });
}
