import { NextResponse } from 'next/server';
import { sesiAdminBaru } from '@/lib/admin-sekarang';
import { tambahTamu } from '@/lib/tamu';
import { keCsv } from '@/lib/csv';
import { tautanTamu } from '@/lib/tautan-tamu';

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

/* Ekspor CSV tamu + tautannya (pengganti /api/tamu milik Mini App). */
export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const projectId = Number(id);
  const s = await sesiAdminBaru();
  if (!s) return NextResponse.redirect(new URL('/masuk', _req.url), 303);
  if (!Number.isInteger(projectId) || projectId <= 0) return new Response('Undangan tidak dikenal', { status: 400 });

  const [p] = await s.db.query<{ slug: string | null }>(`select slug from projects where id = $1`, [projectId]);
  if (!p) return new Response('Undangan tidak ditemukan', { status: 404 });

  const baris = await s.db.query<{ nama: string; kuota: number; kategori: string; token: string }>(
    `select nama, kuota, kategori, token from guests
      where project_id = $1 and dihapus_pada is null order by nama`,
    [projectId],
  );
  const dasar = (process.env.APP_URL || 'http://localhost:3000').replace(/\/+$/, '');
  const csv = keCsv([
    ['nama', 'kuota', 'kategori', 'link'],
    ...baris.map((b) => [b.nama, b.kuota, b.kategori || '', tautanTamu(dasar, p.slug, b.token)]),
  ]);
  return new NextResponse(csv, {
    headers: {
      'content-type': 'text/csv; charset=utf-8',
      'content-disposition': `attachment; filename="tamu-acara-${projectId}.csv"`,
      'cache-control': 'no-store',
    },
  });
}
