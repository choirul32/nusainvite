import { NextResponse } from 'next/server';
import { sesiAdmin } from '@/lib/pengelola';
import { simpanDraft, ambilAcara } from '@/lib/acara';
import { terbitkanDanSapuMusik } from '@/lib/terbit';
import { kirimLinkTamu } from '@/lib/link-tamu';
import { kirimPesan } from '@/lib/telegram-api';
import { catatLog } from '@/lib/log';

export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
  const s = await sesiAdmin();
  if (!s) return NextResponse.redirect(new URL('/app', req.url), 303);
  const { sesi, db } = s;

  const form = await req.formData();
  const aksi = String(form.get('aksi') || 'draft');

  if (aksi === 'terbit') {
    const pernahTerbit = Boolean((await ambilAcara(db, sesi.projectId))?.publishedAt);
    const h = await terbitkanDanSapuMusik(db, sesi.projectId);
    const botToken = process.env.TELEGRAM_BOT_TOKEN;
    if (h.ok && botToken) {
      try {
        if (!pernahTerbit) {
          await kirimLinkTamu({ db, botToken, appUrl: process.env.APP_URL || 'http://localhost:3000' }, sesi.projectId);
        } else {
          const klien = await db.query<{ tg_id: string }>(
            `select tg_id::text from members where project_id = $1 and peran in ('klien','pemilik')`, [sesi.projectId],
          );
          for (const k of klien) {
            await kirimPesan(botToken, { chat_id: Number(k.tg_id), text: 'Undangan diperbarui. Link tamu tetap sama — kirim /link untuk daftarnya.' });
          }
        }
      } catch (e) {
        catatLog('warn', 'terbit.notif_klien_gagal', { projectId: sesi.projectId, galat: String((e as Error).message) });
      }
    }
    return NextResponse.redirect(new URL(`/app?tab=acara&${h.ok ? 'ok=Perubahan%20diterbitkan' : 'err=' + encodeURIComponent(h.alasan)}`, req.url), 303);
  }

  const h = await simpanDraft(db, sesi.projectId, {
    nama1: String(form.get('nama1') || ''),
    nama2: String(form.get('nama2') || ''),
    batasRsvp: form.get('batas_rsvp') ? String(form.get('batas_rsvp')) : null,
  });
  return NextResponse.redirect(new URL(`/app?tab=acara&${h.ok ? 'ok=Draft%20disimpan' : 'err=' + encodeURIComponent(h.alasan)}`, req.url), 303);
}
