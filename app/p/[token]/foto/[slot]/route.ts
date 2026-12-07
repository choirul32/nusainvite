import { NextResponse } from 'next/server';
import { getDb, dbSiap } from '@/lib/db';
import { acaraDariTokenPratinjau } from '@/lib/persetujuan';
import { alirkanBerkas } from '@/lib/storage';
import { pathFotoSah } from '@/lib/unggah';
import { SLOT_FOTO } from '@/lib/isi';

export const dynamic = 'force-dynamic';

/* Foto draft untuk halaman pratinjau klien: /p/<token>/foto/<slot|indeks>.
   Token pratinjau adalah bukti akses; bukan rute publik biasa. */
export async function GET(req: Request, { params }: { params: Promise<{ token: string; slot: string }> }) {
  if (!dbSiap()) return new Response('', { status: 404 });
  const { token, slot } = await params;
  const a = await acaraDariTokenPratinjau(await getDb(), token).catch(() => null);
  if (!a) return new Response('', { status: 404 });

  const n = decodeURIComponent(slot || '');
  const idx = Number(n);
  const d = a.draft as unknown as Record<string, unknown>;
  const src = Object.hasOwn(SLOT_FOTO, n)
    ? d?.[SLOT_FOTO[n as keyof typeof SLOT_FOTO]]
    : Number.isInteger(idx) && idx >= 0 ? a.draft.galeri?.[idx] : undefined;
  if (typeof src !== 'string' || !src) return new Response('', { status: 404 });
  if (pathFotoSah(src)) return alirkanBerkas(src, req.headers.get('range'));
  if (/^https:\/\//.test(src)) return NextResponse.redirect(new URL(`/api/gambar?u=${encodeURIComponent(src)}`, req.url), 307);
  return new Response('', { status: 404 });
}
