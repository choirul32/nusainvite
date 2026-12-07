import { NextResponse } from 'next/server';
import { getDb, dbSiap } from '@/lib/db';
import { arsipkanAcaraBasi } from '@/lib/arsip';
import { catatLog } from '@/lib/log';

export const dynamic = 'force-dynamic';

/* Arsip acara basi (>12 bulan, tanpa pesanan aktif) — dipanggil cron bulanan.
   Header Authorization: Bearer <CRON_SECRET>, sama seperti /api/cron/rekap. */
export async function GET(req: Request) {
  const rahasia = process.env.CRON_SECRET;
  if (!rahasia || req.headers.get('authorization') !== `Bearer ${rahasia}`) {
    return NextResponse.json({ ok: false }, { status: 401 });
  }
  if (!dbSiap()) return NextResponse.json({ ok: false }, { status: 503 });

  const hasil = await arsipkanAcaraBasi(await getDb());
  catatLog('info', 'arsip.jalan', { jumlah: hasil.jumlah, ids: hasil.ids });
  return NextResponse.json({ ok: true, ...hasil });
}
