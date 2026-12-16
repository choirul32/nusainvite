import { NextResponse } from 'next/server';
import { sesiAdminBaru } from '@/lib/admin-sekarang';
import { buatPetugasLink, cabutPetugasLink } from '@/lib/petugas-link';

export const dynamic = 'force-dynamic';

/* Kelola link akses petugas dari dashboard. Form biasa, redirect kembali ke tab Petugas. */
export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const projectId = Number(id);
  const balik = (q: string) => NextResponse.redirect(new URL(`/dasbor/undangan/${id}?tab=petugas&${q}`, req.url), 303);

  const asal = req.headers.get('origin') || '';
  const host = req.headers.get('host') || '';
  if (asal && !asal.endsWith(host)) return new Response('origin tidak cocok', { status: 403 });

  const s = await sesiAdminBaru();
  if (!s) return NextResponse.redirect(new URL('/masuk', req.url), 303);
  if (!Number.isInteger(projectId) || projectId <= 0) return balik('err=' + encodeURIComponent('Undangan tidak dikenal'));

  const [p] = await s.db.query<{ id: string }>(`select id::text from projects where id = $1`, [projectId]);
  if (!p) return balik('err=' + encodeURIComponent('Undangan tidak ditemukan'));

  const f = await req.formData().catch(() => null);
  if (!f) return balik('err=' + encodeURIComponent('Form tidak terbaca'));

  const aksi = String(f.get('aksi') || '');
  if (aksi === 'tambah') {
    const h = await buatPetugasLink(s.db, { projectId, nama: String(f.get('nama') || '') });
    return balik(h.ok ? 'ok=' + encodeURIComponent(`Link untuk ${h.petugas.nama} dibuat`) : 'err=' + encodeURIComponent(h.alasan));
  }
  if (aksi === 'cabut') {
    const ok = await cabutPetugasLink(s.db, projectId, String(f.get('id') || ''));
    return balik(ok ? 'ok=' + encodeURIComponent('Link petugas dicabut') : 'err=' + encodeURIComponent('Link tidak ditemukan'));
  }
  return balik('err=' + encodeURIComponent('Aksi tidak dikenal'));
}
