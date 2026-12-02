import { NextResponse } from 'next/server';
import { tanganiUpdate } from '@/lib/bot';
import { getDb, dbSiap } from '@/lib/db';

export const dynamic = 'force-dynamic';

/* Webhook Telegram. Daftarkan dengan secret_token supaya hanya Telegram yang bisa memanggil:
   curl "https://api.telegram.org/bot$TOKEN/setWebhook" -d url=... -d secret_token=$TELEGRAM_WEBHOOK_SECRET */
export async function POST(req: Request) {
  const rahasia = process.env.TELEGRAM_WEBHOOK_SECRET;
  if (!rahasia) return NextResponse.json({ ok: false }, { status: 503 });
  if (req.headers.get('x-telegram-bot-api-secret-token') !== rahasia) return NextResponse.json({ ok: false }, { status: 401 });
  if (!dbSiap()) return NextResponse.json({ ok: false }, { status: 503 });

  let update: unknown;
  try { update = await req.json(); } catch { return NextResponse.json({ ok: false }, { status: 400 }); }

  const hasil = await tanganiUpdate({
    db: await getDb(),
    appUrl: process.env.APP_URL || 'http://localhost:3000',
    botToken: process.env.TELEGRAM_BOT_TOKEN || '',
  }, update as never);

  return NextResponse.json({ ok: true, ...hasil });
}
