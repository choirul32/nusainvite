import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { bacaSesi, NAMA_COOKIE } from '@/lib/session';
import { sesiSah } from '@/lib/anggota';
import { simpanDraft } from '@/lib/acara';
import { terbitkanDanSapuMusik } from '@/lib/terbit';
import { getDb, dbSiap } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
  const c = await cookies();
  const sesi = bacaSesi(c.get(NAMA_COOKIE)?.value, process.env.SESSION_SECRET || '');
  if (!sesi) return NextResponse.redirect(new URL('/app', req.url), 303);
  if (!dbSiap()) return NextResponse.redirect(new URL('/app?tab=acara&err=Database%20belum%20siap', req.url), 303);
  if (sesi.peran !== 'pemilik') return NextResponse.redirect(new URL('/app?tab=acara&err=Hanya%20pemilik%20yang%20bisa%20mengubah%20acara', req.url), 303);

  const form = await req.formData();
  const aksi = String(form.get('aksi') || 'draft');
  const db = await getDb();
  if (!(await sesiSah(db, sesi))) {
    return NextResponse.redirect(new URL('/app?tab=acara&err=' + encodeURIComponent('Akses ke acara ini sudah dicabut'), req.url), 303);
  }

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
