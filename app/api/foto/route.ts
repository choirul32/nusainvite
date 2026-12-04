import { NextResponse } from 'next/server';
import { sesiPengelola } from '@/lib/pengelola';
import { ambilAcara } from '@/lib/acara';
import { alirkanBerkas } from '@/lib/storage';
import { pathFotoSah } from '@/lib/unggah';
import { SLOT_FOTO } from '@/lib/isi';

export const dynamic = 'force-dynamic';

/* Pratinjau foto DRAFT untuk pemilik/petugas: ?n=<indeks galeri> atau ?n=sampul|m1|m2.
   (Tamu memakai /u/<token>/foto/<n>.) */
export async function GET(req: Request) {
  const s = await sesiPengelola();
  if (!s) return new Response('', { status: 401 });
  const n = new URL(req.url).searchParams.get('n') ?? '';
  const a = await ambilAcara(s.db, s.sesi.projectId);
  const d = a?.draft as unknown as Record<string, unknown> | undefined;
  const idx = Number(n);
  const src = Object.hasOwn(SLOT_FOTO, n) ? d?.[SLOT_FOTO[n as keyof typeof SLOT_FOTO]] : Number.isInteger(idx) && idx >= 0 ? a?.draft.galeri?.[idx] : undefined;
  if (typeof src !== 'string' || !src) return new Response('', { status: 404 });
  if (pathFotoSah(src)) return alirkanBerkas(src, req.headers.get('range'));
  if (/^https:\/\//.test(src)) return NextResponse.redirect(new URL(`/api/gambar?u=${encodeURIComponent(src)}`, req.url), 307);
  return new Response('', { status: 404 });
}
