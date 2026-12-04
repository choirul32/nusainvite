import { NextResponse } from 'next/server';
import { sesiPengelola } from '@/lib/pengelola';
import { ubahTema } from '@/lib/acara';

export const dynamic = 'force-dynamic';

/* Ganti tampilan undangan dari dashboard (sama dengan /tema di bot). Langsung berlaku untuk
   draft dan versi terbit. Hanya pemilik. */
export async function POST(req: Request) {
  const balik = (q: string) => NextResponse.redirect(new URL(`/app?tab=acara&${q}`, req.url), 303);
  const asal = req.headers.get('origin') || '';
  const host = req.headers.get('host') || '';
  if (asal && !asal.endsWith(host)) return new Response('origin tidak cocok', { status: 403 });

  const s = await sesiPengelola();
  if (!s) return NextResponse.redirect(new URL('/app', req.url), 303);
  if (s.sesi.peran !== 'pemilik') return balik('err=' + encodeURIComponent('Hanya pemilik yang bisa mengganti tampilan'));

  const tema = String((await req.formData().catch(() => null))?.get('tema') ?? '');
  if (tema !== 'biru' && tema !== 'boarding') return balik('err=' + encodeURIComponent('Pilihan tampilan tidak dikenal'));
  const h = await ubahTema(s.db, s.sesi.projectId, tema);
  return balik(h.ok ? 'ok=' + encodeURIComponent(`Tampilan diganti ke ${tema === 'biru' ? 'Boarding Pass' : 'Klasik'}`) : 'err=' + encodeURIComponent(h.alasan));
}
