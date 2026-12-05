import { NextResponse } from 'next/server';
import { sesiAdminBebas } from '@/lib/pengelola';
import { prosesPesananAdmin } from '@/lib/bot';
import { modeUjiDiizinkan } from '@/lib/mode-uji';
import { catatLog } from '@/lib/log';

export const dynamic = 'force-dynamic';

/* Lunas / Tolak pesanan dari beranda admin. Konfirmasi dilakukan di browser (data-konfirmasi);
   klien dan pemesan diberi tahu lewat bot, sama seperti tombol di Telegram. */
export async function POST(req: Request) {
  const asal = req.headers.get('origin') || '';
  const host = req.headers.get('host') || '';
  let hostAsal = '';
  try { hostAsal = asal ? new URL(asal).host : ''; } catch { hostAsal = '?'; }
  if (asal && hostAsal !== host) return new Response('origin tidak cocok', { status: 403 });

  const s = await sesiAdminBebas();
  if (!s) return NextResponse.redirect(new URL('/masuk', req.url), 303);

  const f = await req.formData().catch(() => null);
  const aksi = String(f?.get('aksi') ?? '');
  const kode = String(f?.get('kode') ?? '').trim().toUpperCase();
  const balik = (q: string) => NextResponse.redirect(new URL(`/app/semua?${q}`, req.url), 303);
  if ((aksi !== 'lunas' && aksi !== 'tolak') || !/^NI-[A-Z0-9]{5}$/.test(kode)) {
    return balik('err=' + encodeURIComponent('Permintaan tidak valid'));
  }

  const h = await prosesPesananAdmin({
    db: s.db,
    appUrl: process.env.APP_URL || new URL(req.url).origin,
    botToken: process.env.TELEGRAM_BOT_TOKEN || '',
    adminTgId: process.env.ADMIN_TG_ID ? Number(process.env.ADMIN_TG_ID) : undefined,
    allowTestMode: modeUjiDiizinkan(),
  }, aksi, kode, s.sesi.tgId);
  catatLog(h.ok ? 'info' : 'warn', `pesanan.${aksi}.web`, { kode, aktor: s.sesi.tgId, ok: h.ok });
  return balik((h.ok ? 'ok=' : 'err=') + encodeURIComponent(h.pesan));
}
