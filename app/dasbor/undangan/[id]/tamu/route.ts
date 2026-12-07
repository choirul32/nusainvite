import { NextResponse } from 'next/server';
import { sesiAdminBaru } from '@/lib/admin-sekarang';
import { tambahTamu } from '@/lib/tamu';

export const dynamic = 'force-dynamic';

/* Tambah tamu dari dashboard v2. Form biasa (tanpa JS), redirect kembali ke tab Tamu.
   Impor CSV belum dipindah ke sini; masih memakai /api/tamu milik Mini App. */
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

  const [p] = await s.db.query<{ id: string }>(`select id::text from projects where id = $1`, [projectId]);
  if (!p) return balik('err=' + encodeURIComponent('Undangan tidak ditemukan'));

  const f = await req.formData().catch(() => null);
  if (!f) return balik('err=' + encodeURIComponent('Form tidak terbaca'));

  const h = await tambahTamu(s.db, projectId, {
    nama: String(f.get('nama') || ''),
    kategori: String(f.get('kategori') || ''),
    kuota: Number(f.get('kuota') || 1),
    nomorMeja: String(f.get('nomorMeja') || ''),
  });
  return balik(h.ok ? 'ok=' + encodeURIComponent(`${h.tamu.nama} ditambahkan`) : 'err=' + encodeURIComponent(h.alasan));
}
