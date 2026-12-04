import { NextResponse } from 'next/server';
import { sesiAdmin } from '@/lib/pengelola';
import { tambahSesi, hapusSesi, ubahSesi } from '@/lib/acara';

export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
  const s = await sesiAdmin();
  const balik = (q: string) => NextResponse.redirect(new URL(`/app?tab=acara&${q}`, req.url), 303);
  if (!s) return NextResponse.redirect(new URL('/app', req.url), 303);
  const { sesi, db } = s;

  const f = await req.formData();
  const aksi = String(f.get('aksi') || 'tambah');

  if (aksi === 'hapus') {
    const h = await hapusSesi(db, sesi.projectId, String(f.get('id') || ''));
    return balik(h.ok ? 'ok=Sesi%20dihapus' : 'err=' + encodeURIComponent(h.alasan));
  }

  if (aksi === 'ubah') {
    const h = await ubahSesi(db, sesi.projectId, {
      id: String(f.get('id') || ''),
      nama: String(f.get('nama') || ''),
      mulai: String(f.get('mulai') || ''),
      lokasi: String(f.get('lokasi') || ''),
    });
    return balik(h.ok ? 'ok=Sesi%20diperbarui' : 'err=' + encodeURIComponent(h.alasan));
  }

  const h = await tambahSesi(db, sesi.projectId, {
    nama: String(f.get('nama') || ''),
    mulai: String(f.get('mulai') || ''),
    lokasi: String(f.get('lokasi') || ''),
  });
  return balik(h.ok ? 'ok=Sesi%20ditambahkan' : 'err=' + encodeURIComponent(h.alasan));
}
