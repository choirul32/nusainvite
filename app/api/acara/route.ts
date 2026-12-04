import { NextResponse } from 'next/server';
import { sesiAdmin } from '@/lib/pengelola';
import { simpanDraft } from '@/lib/acara';
import { terbitkanDanSapuMusik } from '@/lib/terbit';

export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
  const s = await sesiAdmin();
  if (!s) return NextResponse.redirect(new URL('/app', req.url), 303);
  const { sesi, db } = s;

  const form = await req.formData();
  const aksi = String(form.get('aksi') || 'draft');

  if (aksi === 'terbit') {
    const h = await terbitkanDanSapuMusik(db, sesi.projectId);
    return NextResponse.redirect(new URL(`/app?tab=acara&${h.ok ? 'ok=Perubahan%20diterbitkan' : 'err=' + encodeURIComponent(h.alasan)}`, req.url), 303);
  }

  const h = await simpanDraft(db, sesi.projectId, {
    nama1: String(form.get('nama1') || ''),
    nama2: String(form.get('nama2') || ''),
    batasRsvp: form.get('batas_rsvp') ? String(form.get('batas_rsvp')) : null,
  });
  return NextResponse.redirect(new URL(`/app?tab=acara&${h.ok ? 'ok=Draft%20disimpan' : 'err=' + encodeURIComponent(h.alasan)}`, req.url), 303);
}
