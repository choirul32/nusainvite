import { NextResponse } from 'next/server';
import { sesiAdminBaru } from '@/lib/admin-sekarang';
import { ambilAcara } from '@/lib/acara';
import { alirkanBerkas } from '@/lib/storage';
import { pathFotoSah } from '@/lib/unggah';
import { SLOT_FOTO } from '@/lib/isi';

export const dynamic = 'force-dynamic';

/* Pratinjau foto draft di dashboard (sampul/m1/m2/qris, atau indeks galeri), supaya admin
   bisa memastikan unggahannya benar sebelum menerbitkan ulang. Hanya untuk sesi admin.

   Indeks galeri memakai bentuk yang sama dengan rute pratinjau klien (/p/<token>/foto/<n>),
   jadi dashboard dan halaman pratinjau menampilkan sumber yang sama: draft, bukan versi terbit. */
export async function GET(req: Request, { params }: { params: Promise<{ id: string; slot: string }> }) {
  const s = await sesiAdminBaru();
  if (!s) return new Response('', { status: 401 });

  const { id, slot } = await params;
  const projectId = Number(id);
  const nama = decodeURIComponent(slot || '');
  const indeks = Number(nama);
  const kunciSlot = Object.hasOwn(SLOT_FOTO, nama);
  const kunciGaleri = Number.isInteger(indeks) && indeks >= 0;

  if (!Number.isInteger(projectId) || projectId <= 0 || (!kunciSlot && !kunciGaleri)) {
    return new Response('', { status: 404 });
  }

  const a = await ambilAcara(s.db, projectId);
  if (!a) return new Response('', { status: 404 });

  const draft = a.draft as unknown as Record<string, unknown>;
  const src = kunciSlot
    ? draft[SLOT_FOTO[nama as keyof typeof SLOT_FOTO]]
    : a.draft.galeri?.[indeks];
  if (typeof src !== 'string' || !src) return new Response('', { status: 404 });
  if (pathFotoSah(src)) return alirkanBerkas(src, req.headers.get('range'));
  if (/^https:\/\//.test(src)) {
    return NextResponse.redirect(new URL(`/api/gambar?u=${encodeURIComponent(src)}`, req.url), 307);
  }
  return new Response('', { status: 404 });
}
