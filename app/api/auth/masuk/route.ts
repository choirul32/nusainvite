import { NextResponse } from 'next/server';
import { getDb, dbSiap } from '@/lib/db';
import { cekKredensial } from '@/lib/auth-admin';
import { buatCookieAdmin, COOKIE_ADMIN } from '@/lib/sesi-admin';
import { pembatas, kunciIp } from '@/lib/rate-limit';
import { catatLog } from '@/lib/log';

export const dynamic = 'force-dynamic';

/* Masuk dashboard admin dengan email + kata sandi (form POST biasa, tanpa JS).
   Pada sukses memasang cookie HTTP-only 7 hari lalu redirect ke /dasbor. */
export async function POST(req: Request) {
  const ulang = (pesan: string) =>
    NextResponse.redirect(new URL(`/masuk?tab=email&err=${encodeURIComponent(pesan)}`, req.url), 303);

  const asal = req.headers.get('origin') || '';
  const host = req.headers.get('host') || '';
  if (asal && !asal.endsWith(host)) return new Response('origin tidak cocok', { status: 403 });

  const batas = pembatas.masukAdmin.coba(`admin:${kunciIp(req)}`);
  if (!batas.boleh) return ulang('Terlalu banyak percobaan. Tunggu sebentar.');

  const secret = process.env.SESSION_SECRET || '';
  if (secret.length < 32) return ulang('Server belum dikonfigurasi (SESSION_SECRET minimal 32 karakter).');
  if (!dbSiap()) return ulang('Database belum dikonfigurasi.');

  const f = await req.formData().catch(() => null);
  if (!f) return ulang('Form tidak terbaca.');
  const email = String(f.get('email') || '');
  const sandi = String(f.get('sandi') || '');
  if (!email.trim() || !sandi) return ulang('Email dan kata sandi wajib diisi.');

  const admin = await cekKredensial(await getDb(), email, sandi);
  if (!admin) {
    catatLog('warn', 'masuk.admin.gagal', { ip: kunciIp(req) });
    return ulang('Email atau kata sandi salah.');
  }

  catatLog('info', 'masuk.admin', { adminId: admin.id });
  const res = NextResponse.redirect(new URL('/dasbor', req.url), 303);
  res.cookies.set({
    name: COOKIE_ADMIN,
    value: buatCookieAdmin({ id: admin.id, email: admin.email, nama: admin.nama }, secret),
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 7 * 86400,
  });
  return res;
}
