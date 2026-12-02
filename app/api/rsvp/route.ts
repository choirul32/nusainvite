import { NextResponse } from 'next/server';
import { simpanRsvp, infoRsvp } from '@/lib/undangan';
import { beriTahu, teksRsvpBaru, teksRsvpBerubah } from '@/lib/notifikasi';
import { getDb, dbSiap } from '@/lib/db';

export const dynamic = 'force-dynamic';

const jejak = new Map<string, number[]>();

function dibatasi(kunci: string) {
  const kini = Date.now();
  const daftar = (jejak.get(kunci) || []).filter((t) => kini - t < 60_000);
  daftar.push(kini);
  jejak.set(kunci, daftar);
  return daftar.length > 10; // maks 10 kiriman per menit per token
}

export async function POST(req: Request) {
  if (!dbSiap()) return NextResponse.json({ ok: false, error: 'belum dikonfigurasi' }, { status: 503 });

  const form = await req.formData();
  const token = String(form.get('token') || '');
  const asal = req.headers.get('origin') || '';
  const host = req.headers.get('host') || '';
  if (asal && !asal.endsWith(host)) return NextResponse.json({ ok: false, error: 'origin tidak cocok' }, { status: 403 });
  if (!/^[A-Za-z0-9_-]{32,64}$/.test(token)) return NextResponse.redirect(new URL('/u/tidak-valid', req.url), 303);
  if (dibatasi(token)) return NextResponse.redirect(new URL(`/u/${token}?rsvp=${encodeURIComponent('Terlalu sering. Coba lagi sebentar.')}`, req.url), 303);

  const db = await getDb();
  let terakhirGalat = '';
  for (const [kunci, nilai] of form.entries()) {
    if (!kunci.startsWith('status_')) continue;
    const sessionId = String(form.get(`session_${kunci.slice(7)}`) || '');
    const status = String(nilai) === 'tidak' ? 'tidak' : 'hadir';
    const jumlah = Number(form.get(`jumlah_${kunci.slice(7)}`) || 0);
    if (!sessionId) { terakhirGalat = 'sesi tidak dikenal'; continue; }
    const sebelum = await infoRsvp(db, token, sessionId);
    const hasil = await simpanRsvp(db, { token, sessionId, status, jumlah });
    if (!hasil.ok) { terakhirGalat = hasil.alasan; continue; }
    if (sebelum && !(sebelum.sudahAda && sebelum.jumlahLama === hasil.jumlah && status === 'hadir')) {
      const teks = sebelum.sudahAda
        ? teksRsvpBerubah(sebelum.nama, sebelum.sesi, hasil.status, hasil.jumlah)
        : teksRsvpBaru(sebelum.nama, sebelum.sesi, hasil.status, hasil.jumlah);
      await beriTahu(db, sebelum.projectId, teks);
    }
  }

  const url = terakhirGalat
    ? new URL(`/u/${token}?rsvp=${encodeURIComponent(terakhirGalat)}`, req.url)
    : new URL(`/u/${token}?rsvp=ok`, req.url);
  return NextResponse.redirect(url, 303);
}
