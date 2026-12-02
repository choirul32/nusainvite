import { NextResponse } from 'next/server';
import { verifyInitData } from '@/lib/telegram';
import { NAMA_COOKIE, tandatanganiSesi } from '@/lib/session';

/* Tukar initData Mini App menjadi cookie sesi.
   M1: hanya memverifikasi identitas; pencarian anggota di tabel members menyusul. */
export async function POST(req: Request) {
  const botToken = process.env.TELEGRAM_BOT_TOKEN;
  const secret = process.env.SESSION_SECRET;
  if (!botToken || !secret) return NextResponse.json({ ok: false, error: 'Server belum dikonfigurasi' }, { status: 503 });

  let initData = '';
  try {
    const body = (await req.json()) as { initData?: string };
    initData = body.initData || '';
  } catch {
    return NextResponse.json({ ok: false, error: 'Body bukan JSON' }, { status: 400 });
  }

  const hasil = verifyInitData(initData, botToken);
  if (!hasil.ok) return NextResponse.json({ ok: false, error: 'initData tidak valid' }, { status: 401 });

  const cookie = tandatanganiSesi({ tgId: hasil.user.id, nama: hasil.user.first_name || 'Petugas', projectId: 0, peran: 'petugas' }, secret);
  const res = NextResponse.json({ ok: true, tgId: hasil.user.id });
  res.cookies.set(NAMA_COOKIE, cookie, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 30 * 86400,
  });
  return res;
}
