import { NextResponse } from 'next/server';
import { getDb, dbSiap } from '@/lib/db';
import { kirimRekapHarian } from '@/lib/rekap-harian';

export const dynamic = 'force-dynamic';

/* Rekap harian di produksi (pengganti loop di scripts/bot-poll.ts).
   Dipanggil Vercel Cron (vercel.json) dengan header Authorization: Bearer $CRON_SECRET.
   kirimRekapHarian sudah idempoten per hari, jadi panggilan ganda tidak mengirim dua kali. */
export async function GET(req: Request) {
  const rahasia = process.env.CRON_SECRET;
  if (!rahasia || req.headers.get('authorization') !== `Bearer ${rahasia}`) {
    return NextResponse.json({ ok: false }, { status: 401 });
  }
  const token = process.env.TELEGRAM_BOT_TOKEN;
  if (!token || !dbSiap()) return NextResponse.json({ ok: false }, { status: 503 });

  const hasil = await kirimRekapHarian({ db: await getDb(), botToken: token, appUrl: process.env.APP_URL });
  return NextResponse.json({ ok: true, ...hasil });
}
