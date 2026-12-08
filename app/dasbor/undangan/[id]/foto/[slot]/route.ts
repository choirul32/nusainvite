import { NextResponse } from 'next/server';
import { sesiAdminBaru } from '@/lib/admin-sekarang';
import { ambilAcara } from '@/lib/acara';
import { alirkanBerkas } from '@/lib/storage';
import { pathFotoSah } from '@/lib/unggah';

export const dynamic = 'force-dynamic';

/* Pratinjau foto draft di dashboard (sampul/m1/m2/qris), supaya admin bisa memastikan
   unggahan benar-benar tersimpan sebelum menerbitkan ulang. Hanya untuk sesi admin. */
const SLOT = {
  sampul: 'foto_sampul',
  m1: 'foto_mempelai1',
  m2: 'foto_mempelai2',
  qris: 'qris_path',
} as const;
type Slot = keyof typeof SLOT;

export async function GET(req: Request, { params }: { params: Promise<{ id: string; slot: string }> }) {
  const s = await sesiAdminBaru();
  if (!s) return new Response('', { status: 401 });

  const { id, slot } = await params;
  const projectId = Number(id);
  const kunci = SLOT[slot as Slot];
  if (!Number.isInteger(projectId) || projectId <= 0 || !kunci) return new Response('', { status: 404 });

  const a = await ambilAcara(s.db, projectId);
  if (!a) return new Response('', { status: 404 });

  const src = a.draft[kunci];
  if (typeof src !== 'string' || !src) return new Response('', { status: 404 });
  if (pathFotoSah(src)) return alirkanBerkas(src, req.headers.get('range'));
  if (/^https:\/\//.test(src)) {
    return NextResponse.redirect(new URL(`/api/gambar?u=${encodeURIComponent(src)}`, req.url), 307);
  }
  return new Response('', { status: 404 });
}
