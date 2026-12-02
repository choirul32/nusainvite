import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { bacaSesi, NAMA_COOKIE } from '@/lib/session';
import { sesiSah } from '@/lib/anggota';
import { tambahSesi, hapusSesi, ubahSesi } from '@/lib/acara';
import { getDb, dbSiap } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
  const c = await cookies();
  const sesi = bacaSesi(c.get(NAMA_COOKIE)?.value, process.env.SESSION_SECRET || '');
  const balik = (q: string) => NextResponse.redirect(new URL(`/app?tab=acara&${q}`, req.url), 303);
  if (!sesi) return NextResponse.redirect(new URL('/app', req.url), 303);
  if (sesi.peran !== 'pemilik') return balik('err=Hanya%20pemilik%20yang%20bisa%20mengubah%20sesi');
  if (!dbSiap()) return balik('err=Database%20belum%20siap');

  const f = await req.formData();
  const aksi = String(f.get('aksi') || 'tambah');
  const db = await getDb();
  if (!(await sesiSah(db, sesi))) return balik('err=' + encodeURIComponent('Akses ke acara ini sudah dicabut'));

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
