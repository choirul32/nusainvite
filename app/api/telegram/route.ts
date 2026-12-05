import { NextResponse } from 'next/server';
import { modeUjiDiizinkan } from '@/lib/mode-uji';
import { tanganiUpdate } from '@/lib/bot';
import { getDb, dbSiap } from '@/lib/db';
import { pembatas, kunciIp } from '@/lib/rate-limit';

export const dynamic = 'force-dynamic';

/* Webhook Telegram. Daftarkan dengan secret_token supaya hanya Telegram yang bisa memanggil:
   curl "https://api.telegram.org/bot$TOKEN/setWebhook" -d url=... -d secret_token=$TELEGRAM_WEBHOOK_SECRET */
export async function POST(req: Request) {
  const rahasia = process.env.TELEGRAM_WEBHOOK_SECRET;
  if (!rahasia) return NextResponse.json({ ok: false }, { status: 503 });
  if (req.headers.get('x-telegram-bot-api-secret-token') !== rahasia) return NextResponse.json({ ok: false }, { status: 401 });
  if (!dbSiap()) return NextResponse.json({ ok: false }, { status: 503 });
  if (!pembatas.telegram.coba(`tg:${kunciIp(req)}`).boleh) return NextResponse.json({ ok: false }, { status: 429 });

  let update: unknown;
  try { update = await req.json(); } catch { return NextResponse.json({ ok: false }, { status: 400 }); }

  const hasil = await tanganiUpdate({
    db: await getDb(),
    appUrl: process.env.APP_URL || 'http://localhost:3000',
    botToken: process.env.TELEGRAM_BOT_TOKEN || '',
    adminTgId: process.env.ADMIN_TG_ID ? Number(process.env.ADMIN_TG_ID) : undefined,
    paymentInfo: process.env.PAYMENT_INFO,
    allowTestMode: modeUjiDiizinkan(),
  }, update as never);

  return NextResponse.json({ ok: true, ...hasil });
}
