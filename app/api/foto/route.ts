import { NextResponse } from 'next/server';
import { sesiPengelola } from '@/lib/pengelola';
import { ambilAcara } from '@/lib/acara';
import { alirkanBerkas } from '@/lib/storage';
import { pathFotoSah } from '@/lib/unggah';

export const dynamic = 'force-dynamic';

/* Pratinjau foto galeri DRAFT untuk pemilik/petugas (tamu memakai /u/<token>/foto/<n>). */
export async function GET(req: Request) {
  const s = await sesiPengelola();
  if (!s) return new Response('', { status: 401 });
  const n = Number(new URL(req.url).searchParams.get('n'));
  const a = await ambilAcara(s.db, s.sesi.projectId);
  const src = Number.isInteger(n) && n >= 0 ? a?.draft.galeri?.[n] : undefined;
  if (typeof src !== 'string') return new Response('', { status: 404 });
  if (pathFotoSah(src)) return alirkanBerkas(src, req.headers.get('range'));
  if (/^https:\/\//.test(src)) return NextResponse.redirect(new URL(`/api/gambar?u=${encodeURIComponent(src)}`, req.url), 307);
  return new Response('', { status: 404 });
}
