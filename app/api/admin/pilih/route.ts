import { NextResponse } from 'next/server';
import { sesiAdminBebas } from '@/lib/pengelola';
import { NAMA_COOKIE, tandatanganiSesi } from '@/lib/session';
import { tautanBagian } from '@/lib/langkah-acara';

export const dynamic = 'force-dynamic';

/* Admin memilih acara yang dikelola: terbitkan ulang cookie sesi dengan projectId tujuan. */
export async function POST(req: Request) {
  const asal = req.headers.get('origin') || '';
  const host = req.headers.get('host') || '';
  let hostAsal = '';
  try { hostAsal = asal ? new URL(asal).host : ''; } catch { hostAsal = '?'; }
  if (asal && hostAsal !== host) return new Response('origin tidak cocok', { status: 403 });

  const s = await sesiAdminBebas();
  if (!s) return new Response('tidak diizinkan', { status: 403 });
  const secret = process.env.SESSION_SECRET;
  if (!secret) return new Response('Server belum dikonfigurasi', { status: 503 });

  const f = await req.formData().catch(() => null);
  const mentah = String(f?.get('projectId') ?? '').trim();
  const projectId = /^\d+$/.test(mentah) ? Number(mentah) : 0;
  const balik = (q: string) => NextResponse.redirect(new URL(`/app/semua?${q}`, req.url), 303);
  if (!Number.isSafeInteger(projectId) || projectId <= 0) return balik('err=' + encodeURIComponent('Acara tidak valid'));

  const ada = await s.db.query(`select 1 from projects where id = $1`, [projectId]);
  if (ada.length === 0) return balik('err=' + encodeURIComponent('Acara tidak ditemukan'));

  // "ke": bagian tujuan dari beranda (mis. acara:terbit). Hanya nilai dari daftar ini yang diterima.
  const ke = String(f?.get('ke') ?? '');
  const tujuan = /^(ringkasan|tamu|checkin|acara(:(detail|isi|tampilan|petugas|terbit))?)$/.test(ke) ? tautanBagian(ke) : '/app';
  const res = NextResponse.redirect(new URL(tujuan, req.url), 303);
  res.cookies.set(
    NAMA_COOKIE,
    tandatanganiSesi({ tgId: s.sesi.tgId, nama: s.sesi.nama, projectId, peran: 'admin' }, secret),
    { httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production', path: '/', maxAge: 30 * 86400 },
  );
  return res;
}
