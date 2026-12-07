import { NextResponse } from 'next/server';
import { COOKIE_ADMIN } from '@/lib/sesi-admin';

export const dynamic = 'force-dynamic';

/* Keluar dari dashboard admin: hapus cookie sesi v2. Sesi Telegram (bp_sesi)
   sengaja tidak disentuh — /app tetap punya jalurnya sendiri. */
export async function POST(req: Request) {
  const res = NextResponse.redirect(new URL('/masuk', req.url), 303);
  res.cookies.set({ name: COOKIE_ADMIN, value: '', path: '/', maxAge: 0 });
  return res;
}
