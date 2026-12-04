import { NextResponse } from 'next/server';
import { sesiAdmin } from '@/lib/pengelola';
import { ambilAcara } from '@/lib/acara';
import { getDb } from '@/lib/db';
import { acaraDariTokenPratinjau } from '@/lib/persetujuan';
import { alirkanBerkas } from '@/lib/storage';
import { pathFotoSah } from '@/lib/unggah';
import { SLOT_FOTO } from '@/lib/isi';

export const dynamic = 'force-dynamic';

/* Pratinjau foto DRAFT untuk admin: ?n=<indeks galeri> atau ?n=sampul|m1|m2.
   (Tamu memakai /u/<token>/foto/<n>.) */
export async function GET(req: Request) {
  const q = new URL(req.url).searchParams;
  const tokenP = q.get('p');
  let a;
  if (tokenP) {
    a = await acaraDariTokenPratinjau(await getDb(), tokenP);
    if (!a) return new Response('', { status: 404 });
  } else {
    const s = await sesiAdmin();
    if (!s) return new Response('', { status: 401 });
    a = await ambilAcara(s.db, s.sesi.projectId);
  }
  const n = q.get('n') ?? '';
  const d = a?.draft as unknown as Record<string, unknown> | undefined;
  const idx = Number(n);
  const src = Object.hasOwn(SLOT_FOTO, n) ? d?.[SLOT_FOTO[n as keyof typeof SLOT_FOTO]] : Number.isInteger(idx) && idx >= 0 ? a?.draft.galeri?.[idx] : undefined;
  if (typeof src !== 'string' || !src) return new Response('', { status: 404 });
  if (pathFotoSah(src)) return alirkanBerkas(src, req.headers.get('range'));
  if (/^https:\/\//.test(src)) return NextResponse.redirect(new URL(`/api/gambar?u=${encodeURIComponent(src)}`, req.url), 307);
  return new Response('', { status: 404 });
}
