import { NextResponse } from 'next/server';
import { sesiAdmin } from '@/lib/pengelola';
import { ambilAcara } from '@/lib/acara';
import { susunAcara } from '@/lib/undangan';
import { kirimPratinjau } from '@/lib/persetujuan';

export const dynamic = 'force-dynamic';

/* Admin mengirim pratinjau draft ke klien lewat bot untuk disetujui. */
export async function POST(req: Request) {
  const asal = req.headers.get('origin') || '';
  const host = req.headers.get('host') || '';
  let hostAsal = '';
  try { hostAsal = asal ? new URL(asal).host : ''; } catch { hostAsal = '?'; }
  if (asal && hostAsal !== host) return new Response('origin tidak cocok', { status: 403 });

  const s = await sesiAdmin();
  if (!s) return NextResponse.redirect(new URL('/app', req.url), 303);

  const balik = (q: string) => NextResponse.redirect(new URL(`/app?tab=acara&${q}`, req.url), 303);
  const err = (m: string) => balik('err=' + encodeURIComponent(m));

  const f = await req.formData().catch(() => null);
  const aksi = String(f?.get('aksi') || '');
  if (aksi !== 'kirim') return err('Aksi tidak dikenal');

  const token = process.env.TELEGRAM_BOT_TOKEN;
  if (!token) return err('Bot Telegram belum dikonfigurasi di server');

  const a = await ambilAcara(s.db, s.sesi.projectId);
  if (!a) return err('Acara tidak ditemukan');
  if (susunAcara(a.draft as unknown as Record<string, unknown>).tema !== 'biru') {
    return err('Pratinjau hanya tersedia untuk tema biru. Ganti tema ke biru dulu (/tema biru).');
  }

  const h = await kirimPratinjau(
    { db: s.db, botToken: token, appUrl: process.env.APP_URL || 'http://localhost:3000' },
    s.sesi.projectId,
  );
  return h.ok ? balik('ok=' + encodeURIComponent('Pratinjau terkirim ke klien. Tunggu persetujuannya.')) : err(h.alasan);
}
