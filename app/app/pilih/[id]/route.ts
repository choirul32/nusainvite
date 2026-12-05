import { NextResponse } from 'next/server';
import { sesiAdminBebas } from '@/lib/pengelola';
import { NAMA_COOKIE, tandatanganiSesi } from '@/lib/session';

export const dynamic = 'force-dynamic';

/* Tautan dari tombol "📅 Acara aktif" di bot: langsung pilih acara lalu buka dashboard.
   GET dipakai karena dibuka dari tombol Telegram. Efeknya hanya mengganti acara yang
   sedang dilihat admin sendiri; tanpa sesi admin, diarahkan ke /app (petunjuk masuk). */
export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const projectId = /^\d{1,15}$/.test(id) ? Number(id) : 0;
  const s = await sesiAdminBebas();
  const secret = process.env.SESSION_SECRET;
  if (!s || !secret || projectId <= 0) return NextResponse.redirect(new URL('/app', req.url), 303);

  const ada = await s.db.query(`select 1 from projects where id = $1`, [projectId]);
  if (ada.length === 0) {
    return NextResponse.redirect(new URL(`/app/semua?err=${encodeURIComponent('Acara tidak ditemukan')}`, req.url), 303);
  }

  const res = NextResponse.redirect(new URL('/app', req.url), 303);
  res.cookies.set(
    NAMA_COOKIE,
    tandatanganiSesi({ tgId: s.sesi.tgId, nama: s.sesi.nama, projectId, peran: 'admin' }, secret),
    { httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production', path: '/', maxAge: 30 * 86400 },
  );
  return res;
}
