import { NextResponse } from 'next/server';
import { getDb, dbSiap } from '@/lib/db';
import { tukarKodeMasuk } from '@/lib/kode-masuk';
import { anggotaDi } from '@/lib/anggota';
import { NAMA_COOKIE, tandatanganiSesi } from '@/lib/session';
import { pembatas, kunciIp } from '@/lib/rate-limit';
import { catatLog } from '@/lib/log';

export const dynamic = 'force-dynamic';

/* Tukar kode dari bot menjadi cookie sesi. Menerima form (redirect) maupun JSON. */
export async function POST(req: Request) {
  const json = (req.headers.get('content-type') || '').includes('application/json');
  const gagal = (pesan: string, status: number) =>
    json
      ? NextResponse.json({ ok: false, error: pesan }, { status })
      : NextResponse.redirect(new URL(`/masuk?err=${encodeURIComponent(pesan)}`, req.url), 303);

  const batas = pembatas.masuk.coba(`kode:${kunciIp(req)}`);
  if (!batas.boleh) {
    return json
      ? NextResponse.json({ ok: false, error: 'Terlalu banyak percobaan. Coba lagi sebentar.' }, {
          status: 429, headers: { 'retry-after': String(batas.detikTunggu) },
        })
      : NextResponse.redirect(new URL(`/masuk?err=${encodeURIComponent('Terlalu banyak percobaan. Tunggu sebentar.')}`, req.url), 303);
  }

  const secret = process.env.SESSION_SECRET;
  if (!secret) return gagal('Server belum dikonfigurasi', 503);

  let kode = '';
  try {
    if (json) kode = String(((await req.json()) as { kode?: string }).kode || '');
    else kode = String((await req.formData()).get('kode') || '');
  } catch {
    return gagal('Permintaan tidak terbaca', 400);
  }
  if (!kode.trim()) return gagal('Kode belum diisi', 400);

  if (!dbSiap()) return gagal('Database belum dikonfigurasi', 503);
  const db = await getDb();

  const hasil = await tukarKodeMasuk(db, kode);
  if (!hasil) {
    catatLog('warn', 'masuk.kode.gagal', { ip: kunciIp(req) });
    return gagal('Kode salah, sudah dipakai, atau kedaluwarsa', 401);
  }

  // Kode hanya berlaku untuk anggota yang masih terdaftar di acara itu.
  const anggota = await anggotaDi(db, hasil.tgId, hasil.projectId);
  if (!anggota) return gagal('Akses ke acara ini sudah dicabut', 403);

  catatLog('info', 'masuk.kode', { projectId: hasil.projectId, peran: anggota.peran });

  const res = json
    ? NextResponse.json({ ok: true, peran: anggota.peran, projectId: hasil.projectId })
    : NextResponse.redirect(new URL('/app', req.url), 303);
  res.cookies.set(
    NAMA_COOKIE,
    tandatanganiSesi({ tgId: hasil.tgId, nama: anggota.nama, projectId: hasil.projectId, peran: anggota.peran }, secret),
    { httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production', path: '/', maxAge: 30 * 86400 },
  );
  return res;
}
