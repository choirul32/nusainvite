import { NextResponse } from 'next/server';
import { sesiCheckin } from '@/lib/pengelola';
import { checkinScope } from '@/lib/checkin-scope';
import { getDb } from '@/lib/db';
import { gagal } from '@/lib/http';
import { catatLog } from '@/lib/log';
import { catatMetrik } from '@/lib/metrik';
import { pembatas, kunciIp } from '@/lib/rate-limit';

export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
  const s = await sesiCheckin();
  if (!s) return gagal('Belum masuk', 401);
  const { sesi } = s;

  if (!pembatas.checkin.coba(`checkin:${sesi.projectId}:${kunciIp(req)}`).boleh) {
    return gagal('Terlalu banyak permintaan. Coba lagi sebentar.', 429);
  }

  const asal = req.headers.get('origin') || '';
  const host = req.headers.get('host') || '';
  if (asal && !asal.endsWith(host)) return gagal('origin tidak cocok', 403);

  const tipe = req.headers.get('content-type') || '';
  let body: { sessionId?: string; qrToken?: string; guestId?: string } = {};
  if (tipe.includes('application/x-www-form-urlencoded') || tipe.includes('multipart/form-data')) {
    const f = await req.formData();
    body = { sessionId: String(f.get('sessionId') || ''), guestId: String(f.get('guestId') || ''), qrToken: String(f.get('qrToken') || '') };
  } else {
    try { body = await req.json(); } catch { return gagal('Body bukan JSON'); }
  }

  const hasil = await (async () => {
    return checkinScope(s.db, {
      projectId: sesi.projectId,
      sessionId: String(body.sessionId || ''),
      petugasTgId: sesi.tgId,
      qrToken: body.qrToken ? String(body.qrToken) : undefined,
      guestId: body.guestId ? String(body.guestId) : undefined,
    });
  })();
  if (hasil.ok && hasil.hasil === 'baru') {
    await catatMetrik(await getDb(), { projectId: sesi.projectId, nama: 'check_in', guestId: hasil.guestId, sessionId: body.sessionId });
  }

  catatLog(hasil.ok ? 'info' : 'warn', 'checkin', {
    projectId: sesi.projectId,
    sesi: String(body.sessionId || ''),
    hasil: hasil.ok ? hasil.hasil : 'ditolak',
    alasan: hasil.ok ? undefined : hasil.alasan,
  });

  if (hasil.ok && !tipe.includes('json')) {
    const q = hasil.hasil === 'baru' ? `ok=${encodeURIComponent(hasil.nama + ' berhasil check-in')}` : `err=${encodeURIComponent(hasil.nama + ' sudah check-in')}`;
    return NextResponse.redirect(new URL(`/app?tab=checkin&${q}`, req.url), 303);
  }
  return NextResponse.json(hasil, { status: hasil.ok ? 200 : 400 });
}
