import { NextResponse } from 'next/server';
import { sesiAdminBaru } from '@/lib/admin-sekarang';
import { buatKodeKlien } from '@/lib/tautan-klien';
import { catatLog } from '@/lib/log';

export const dynamic = 'force-dynamic';

/* Admin membuat kode tautan klien. Kode ditampilkan SEKALI lewat query string, karena
   database hanya menyimpan hash-nya. Kalau admin kehilangan kodenya, buat ulang:
   kode lama otomatis mati. */
export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const projectId = Number(id);
  const balik = (q: string) => NextResponse.redirect(new URL(`/dasbor/undangan/${id}?tab=persetujuan&${q}`, req.url), 303);

  const asal = req.headers.get('origin') || '';
  const host = req.headers.get('host') || '';
  if (asal && !asal.endsWith(host)) return new Response('origin tidak cocok', { status: 403 });

  const s = await sesiAdminBaru();
  if (!s) return NextResponse.redirect(new URL('/masuk', req.url), 303);
  if (!Number.isInteger(projectId) || projectId <= 0) return balik('err=' + encodeURIComponent('Undangan tidak dikenal'));

  const [p] = await s.db.query<{ id: string }>(`select id::text from projects where id = $1`, [projectId]);
  if (!p) return balik('err=' + encodeURIComponent('Undangan tidak ditemukan'));

  const { kode } = await buatKodeKlien(s.db, projectId);
  catatLog('info', 'klien.kode', { projectId });
  return balik('kode=' + encodeURIComponent(kode));
}
