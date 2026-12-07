import { NextResponse } from 'next/server';
import { getDb, dbSiap } from '@/lib/db';
import { aksesPetugas } from '@/lib/petugas-link';
import { checkinScope } from '@/lib/checkin-scope';
import { catatMetrik } from '@/lib/metrik';
import { catatLog } from '@/lib/log';
import { pembatas, kunciIp } from '@/lib/rate-limit';
import { gagal } from '@/lib/http';

export const dynamic = 'force-dynamic';

/* Check-in oleh petugas lewat link akses (tanpa akun).
   Token link adalah bukti identitas; sesi tetap harus milik acara yang sama. */
export async function POST(req: Request) {
  if (!dbSiap()) return gagal('Database belum dikonfigurasi', 503);

  const tipe = req.headers.get('content-type') || '';
  let body: { token?: string; sessionId?: string; qrToken?: string; guestId?: string } = {};
  if (tipe.includes('application/x-www-form-urlencoded') || tipe.includes('multipart/form-data')) {
    const f = await req.formData();
    body = { token: String(f.get('token') || ''), sessionId: String(f.get('sessionId') || ''), qrToken: String(f.get('qrToken') || ''), guestId: String(f.get('guestId') || '') };
  } else {
    try { body = await req.json(); } catch { return gagal('Body bukan JSON'); }
  }

  const asal = req.headers.get('origin') || '';
  const host = req.headers.get('host') || '';
  if (asal && !asal.endsWith(host)) return gagal('origin tidak cocok', 403);

  const db = await getDb();
  const akses = await aksesPetugas(db, String(body.token || ''));
  if (!akses) return gagal('Link petugas tidak berlaku. Minta admin membuat link baru.', 401);

  if (!pembatas.checkin.coba(`petugas:${akses.id}:${kunciIp(req)}`).boleh) {
    return gagal('Terlalu banyak permintaan. Coba lagi sebentar.', 429);
  }

  const hasil = await checkinScope(db, {
    projectId: akses.projectId,
    sessionId: String(body.sessionId || ''),
    petugasLinkId: akses.id,
    qrToken: body.qrToken ? String(body.qrToken) : undefined,
    guestId: body.guestId ? String(body.guestId) : undefined,
  });

  if (hasil.ok && hasil.hasil === 'baru') {
    await catatMetrik(db, { projectId: akses.projectId, nama: 'check_in', guestId: hasil.guestId, sessionId: String(body.sessionId || '') });
  }
  catatLog(hasil.ok ? 'info' : 'warn', 'checkin.petugas', {
    projectId: akses.projectId,
    sesi: String(body.sessionId || ''),
    hasil: hasil.ok ? hasil.hasil : 'ditolak',
    alasan: hasil.ok ? undefined : hasil.alasan,
  });

  return NextResponse.json(hasil, { status: hasil.ok ? 200 : 400 });
}
