import { NextResponse } from 'next/server';
import { verifyInitData } from '@/lib/telegram';
import { NAMA_COOKIE, tandatanganiSesi } from '@/lib/session';
import { cariAnggota } from '@/lib/anggota';
import { getDb, dbSiap } from '@/lib/db';
import { pembatas, kunciIp } from '@/lib/rate-limit';

/* Tukar initData Mini App menjadi cookie sesi. Hanya ID Telegram yang terdaftar di members. */
export async function POST(req: Request) {
  const batas = pembatas.masuk.coba(`masuk:${kunciIp(req)}`);
  if (!batas.boleh) {
    return NextResponse.json({ ok: false, error: 'Terlalu banyak percobaan. Coba lagi sebentar.' }, {
      status: 429, headers: { 'retry-after': String(batas.detikTunggu) },
    });
  }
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

  if (!dbSiap()) return NextResponse.json({ ok: false, error: 'Database belum dikonfigurasi' }, { status: 503 });
  const anggota = await cariAnggota(await getDb(), hasil.user.id);
  if (!anggota) return NextResponse.json({ ok: false, error: 'ID Telegram ini belum terdaftar di acara mana pun' }, { status: 403 });

  const cookie = tandatanganiSesi({
    tgId: hasil.user.id,
    nama: anggota.nama || hasil.user.first_name || 'Petugas',
    projectId: anggota.projectId,
    peran: anggota.peran,
  }, secret);

  const res = NextResponse.json({ ok: true, tgId: hasil.user.id, peran: anggota.peran, projectId: anggota.projectId });
  res.cookies.set(NAMA_COOKIE, cookie, {
    httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production', path: '/', maxAge: 30 * 86400,
  });
  return res;
}
