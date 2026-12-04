import { NextResponse } from 'next/server';
import { verifyInitData } from '@/lib/telegram';
import { NAMA_COOKIE, tandatanganiSesi } from '@/lib/session';
import { identitasMasuk } from '@/lib/anggota';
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
  const db = await getDb();
  /* Admin tidak terikat acara; selain itu hanya petugas (acara terbaru tempat ia terdaftar). */
  const tgId = hasil.user.id;
  const [petugas] = await db.query<{ project_id: string }>(
    `select m.project_id::text from members m join projects p on p.id = m.project_id
      where m.tg_id = $1 and m.peran = 'petugas' order by p.created_at desc, p.id desc limit 1`,
    [tgId],
  );
  const id = await identitasMasuk(db, tgId, petugas ? Number(petugas.project_id) : null);
  if (!id) return NextResponse.json({ ok: false, error: 'Dashboard dikelola admin Nusainvite.' }, { status: 403 });

  const cookie = tandatanganiSesi({
    tgId,
    nama: id.nama || hasil.user.first_name || 'Petugas',
    projectId: id.projectId,
    peran: id.peran,
  }, secret);

  const tujuan = id.peran === 'admin' ? '/app/semua' : '/app?tab=checkin';
  const res = NextResponse.json({ ok: true, tgId, peran: id.peran, projectId: id.projectId, tujuan });
  res.cookies.set(NAMA_COOKIE, cookie, {
    httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production', path: '/', maxAge: 30 * 86400,
  });
  return res;
}
