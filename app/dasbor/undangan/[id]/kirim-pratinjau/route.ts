import { NextResponse } from 'next/server';
import { sesiAdminBaru } from '@/lib/admin-sekarang';
import { kirimPratinjau, pastikanTokenPratinjau, putarTokenPratinjau } from '@/lib/persetujuan';
import { catatLog } from '@/lib/log';

export const dynamic = 'force-dynamic';

/* Kirim pratinjau ke klien lewat bot Telegram (atau siapkan tautannya bila bot belum ada).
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

  /* Tautan pratinjau selalu disiapkan, walaupun bot tidak tersedia: admin tetap bisa
     mengirim tautannya manual lewat WhatsApp. Kirim ulang memutar token supaya tautan
     lama (14 hari atau yang pernah bocor) langsung mati. */
  const [lama] = await s.db.query<{ ada: boolean }>(
    `select pratinjau_token is not null as ada from projects where id = $1`,
    [projectId],
  );
  const token = await (lama?.ada ? putarTokenPratinjau(s.db, projectId) : pastikanTokenPratinjau(s.db, projectId)).catch(() => null);
  if (!token) return balik('err=' + encodeURIComponent('Undangan tidak ditemukan'));

  const botToken = process.env.TELEGRAM_BOT_TOKEN;
  if (!botToken) {
    catatLog('warn', 'pratinjau.tanpa_bot', { projectId });
    return balik('ok=' + encodeURIComponent('Tautan pratinjau siap. Bot Telegram belum dikonfigurasi, jadi kirim tautannya manual ke klien.'));
  }

  const h = await kirimPratinjau(
    { db: s.db, botToken, appUrl: process.env.APP_URL || 'http://localhost:3000' },
    projectId,
  );
  catatLog(h.ok ? 'info' : 'warn', 'pratinjau.kirim', { projectId, ok: h.ok });
  return h.ok
    ? balik('ok=' + encodeURIComponent('Pratinjau terkirim ke klien lewat Telegram. Tunggu keputusannya.'))
    : balik('err=' + encodeURIComponent(h.alasan));
}
