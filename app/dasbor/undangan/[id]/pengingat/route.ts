import { NextResponse } from 'next/server';
import { sesiAdminBaru } from '@/lib/admin-sekarang';
import { catatPengingat } from '@/lib/pengingat';

export const dynamic = 'force-dynamic';

/* Tandai pengingat tamu sudah dikirim (dibatasi 3 hari). Teks pesannya disalin
   admin dari dashboard ke WhatsApp; bot tidak mengirim apa pun. */
export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const projectId = Number(id);
  const balik = (q: string) => NextResponse.redirect(new URL(`/dasbor/undangan/${id}?tab=tamu&${q}`, req.url), 303);

  const asal = req.headers.get('origin') || '';
  const host = req.headers.get('host') || '';
  if (asal && !asal.endsWith(host)) return new Response('origin tidak cocok', { status: 403 });

  const s = await sesiAdminBaru();
  if (!s) return NextResponse.redirect(new URL('/masuk', req.url), 303);
  if (!Number.isInteger(projectId) || projectId <= 0) return balik('err=' + encodeURIComponent('Undangan tidak dikenal'));

  const f = await req.formData().catch(() => null);
  const jumlah = Number(f?.get('jumlah') || 0);
  await catatPengingat(s.db, projectId, Number.isFinite(jumlah) && jumlah > 0 ? jumlah : 0);
  return balik('ok=' + encodeURIComponent('Pengingat ditandai terkirim. Bisa diulang 3 hari lagi.'));
}
