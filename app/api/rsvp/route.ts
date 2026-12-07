import { NextResponse } from 'next/server';
import { simpanRsvp, infoRsvp } from '@/lib/undangan';
import { beriTahu, pesanUntukRsvp } from '@/lib/notifikasi';
import { getDb, dbSiap } from '@/lib/db';
import { gagal } from '@/lib/http';
import { catatLog } from '@/lib/log';
import { catatMetrikTamu } from '@/lib/metrik';
import { tautanTamu, slugDariToken } from '@/lib/tautan-tamu';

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
  if (!dbSiap()) return gagal('Database belum dikonfigurasi', 503);

  const form = await req.formData();
  const token = String(form.get('token') || '');
  const asal = req.headers.get('origin') || '';
  const host = req.headers.get('host') || '';
  if (asal && !asal.endsWith(host)) return gagal('origin tidak cocok', 403);
  if (!/^[A-Za-z0-9_-]{32,64}$/.test(token)) return NextResponse.redirect(new URL('/u/tidak-valid', req.url), 303);
  const dbAwal = await getDb();
  const slug = await slugDariToken(dbAwal, token).catch(() => null);
  const kembaliKe = (q: string) => new URL(`${tautanTamu(new URL(req.url).origin, slug, token)}?${q}`, req.url);
  const terlaluSering = dibatasi(token);
  if (terlaluSering && req.headers.get('x-rsvp-json') === '1') return NextResponse.json({ ok: false, galat: 'Terlalu sering. Coba lagi sebentar.' }, { status: 429 });
  if (terlaluSering) return NextResponse.redirect(kembaliKe(`rsvp=${encodeURIComponent('Terlalu sering. Coba lagi sebentar.')}`), 303);

  const db = dbAwal;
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
    await catatMetrikTamu(db, { guestId: hasil.guestId, nama: hasil.status === 'hadir' ? 'rsvp_hadir' : 'rsvp_tidak', sessionId });
    if (sebelum) {
      const pesan = pesanUntukRsvp(sebelum, { status: hasil.status, jumlah: hasil.jumlah });
      if (pesan) await beriTahu(db, sebelum.projectId, pesan);
    }
  }

  catatLog(terakhirGalat ? 'warn' : 'info', 'rsvp', { galat: terakhirGalat || undefined });

  /* Klien undangan mengirim lewat fetch (tanpa muat ulang halaman) dan minta JSON. */
  if (req.headers.get('x-rsvp-json') === '1') {
    return NextResponse.json(terakhirGalat ? { ok: false, galat: terakhirGalat } : { ok: true }, { status: terakhirGalat ? 400 : 200 });
  }

  const url = kembaliKe(terakhirGalat ? `rsvp=${encodeURIComponent(terakhirGalat)}` : 'rsvp=ok');
  return NextResponse.redirect(url, 303);
}
