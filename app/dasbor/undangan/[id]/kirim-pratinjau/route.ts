import { NextResponse } from 'next/server';
import { sesiAdminBaru } from '@/lib/admin-sekarang';
import { kirimPratinjau, siapkanPratinjau, adaKlienTelegram } from '@/lib/persetujuan';
import { catatLog } from '@/lib/log';

export const dynamic = 'force-dynamic';

/* Catat pratinjau terkirim, lalu kirim lewat Telegram bila klien sudah terhubung.
   Form biasa dari dashboard, redirect balik ke tab Persetujuan. */
export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const projectId = Number(id);
  const balik = (q: string) => NextResponse.redirect(new URL(`/dasbor/undangan/${id}?tab=persetujuan&${q}`, req.url), 303);

  const asal = req.headers.get('origin') || '';
  const host = req.headers.get('host') || '';
  if (asal && !asal.endsWith(host)) return new Response('origin tidak cocok', { status: 403 });

  const s = await sesiAdminBaru();
  if (!s) return NextResponse.redirect(new URL('/masuk', req.url), 303);
  if (!Number.isInteger(projectId) || projectId <= 0) return balik('err=' + encodeURIComponent('Undangan tidak dikenal'));

  /* Pratinjau SELALU dicatat (token baru, hash, waktu kirim) tanpa bergantung pada Telegram,
     supaya klien yang menerima tautan lewat WhatsApp bisa menyetujui. Kirim ulang memutar
     token: tautan lama (14 hari atau yang pernah bocor) langsung mati. */
  const siap = await siapkanPratinjau(s.db, projectId, { putar: true });
  if (!siap.ok) return balik('err=' + encodeURIComponent(siap.alasan));

  const pesanWa = 'Pratinjau siap. Kirim tautannya ke klien lewat WhatsApp.';
  const botToken = process.env.TELEGRAM_BOT_TOKEN;
  if (!botToken || !(await adaKlienTelegram(s.db, projectId))) {
    catatLog('info', 'pratinjau.siap_tanpa_telegram', { projectId, bot: Boolean(botToken) });
    return balik('ok=' + encodeURIComponent(pesanWa));
  }

  const h = await kirimPratinjau(
    { db: s.db, botToken, appUrl: process.env.APP_URL || 'http://localhost:3000', siap },
    projectId,
  );
  catatLog(h.ok ? 'info' : 'warn', 'pratinjau.kirim', { projectId, ok: h.ok });
  return balik('ok=' + encodeURIComponent(h.ok
    ? 'Pratinjau terkirim ke klien lewat Telegram. Tunggu keputusannya.'
    : 'Tautan siap, Telegram gagal. Kirim tautannya ke klien lewat WhatsApp.'));
}
