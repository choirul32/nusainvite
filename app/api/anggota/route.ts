import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { bacaSesi, NAMA_COOKIE } from '@/lib/session';
import { sesiSah, tambahAnggota, hapusAnggota } from '@/lib/anggota';
import { getDb, dbSiap } from '@/lib/db';
import { gagal, berhasil } from '@/lib/http';
import { catatLog } from '@/lib/log';

export const dynamic = 'force-dynamic';

/* Kelola petugas acara (undang / cabut). Hanya pemilik.
   Menerima form (redirect balik ke tab Acara) maupun JSON. */
export async function POST(req: Request) {
  const json = (req.headers.get('content-type') || '').includes('application/json');
  const balik = (q: string) => NextResponse.redirect(new URL(`/app?tab=acara&${q}`, req.url), 303);

  const c = await cookies();
  const sesi = bacaSesi(c.get(NAMA_COOKIE)?.value, process.env.SESSION_SECRET || '');
  if (!sesi) return json ? gagal('Belum masuk', 401) : NextResponse.redirect(new URL('/app', req.url), 303);
  if (sesi.peran !== 'pemilik') {
    return json ? gagal('Hanya pemilik yang bisa mengatur petugas', 403) : balik('err=' + encodeURIComponent('Hanya pemilik yang bisa mengatur petugas'));
  }
  if (!dbSiap()) return json ? gagal('Database belum dikonfigurasi', 503) : balik('err=' + encodeURIComponent('Database belum siap'));

  let aksi = '';
  let tgId = '';
  let nama = '';
  try {
    if (json) {
      const b = (await req.json()) as { aksi?: string; tgId?: string | number; nama?: string };
      aksi = String(b.aksi || '');
      tgId = String(b.tgId ?? '');
      nama = String(b.nama ?? '');
    } else {
      const f = await req.formData();
      aksi = String(f.get('aksi') || '');
      tgId = String(f.get('tgId') || '');
      nama = String(f.get('nama') || '');
    }
  } catch {
    return json ? gagal('Permintaan tidak terbaca') : balik('err=' + encodeURIComponent('Permintaan tidak terbaca'));
  }

  const db = await getDb();
  if (!(await sesiSah(db, sesi))) {
    return json ? gagal('Akses ke acara ini sudah dicabut', 401) : balik('err=' + encodeURIComponent('Akses sudah dicabut'));
  }

  const hasil =
    aksi === 'tambah'
      ? await tambahAnggota(db, sesi.projectId, { tgId: Number(tgId), nama })
      : aksi === 'cabut'
        ? await hapusAnggota(db, sesi.projectId, Number(tgId))
        : { ok: false as const, alasan: 'aksi tidak dikenal' };

  catatLog(hasil.ok ? 'info' : 'warn', `anggota.${aksi}`, { projectId: sesi.projectId, aktor: sesi.tgId, ok: hasil.ok });

  if (json) return hasil.ok ? berhasil() : gagal(hasil.alasan);
  return hasil.ok
    ? balik(aksi === 'tambah' ? 'ok=' + encodeURIComponent('Petugas ditambahkan') : 'ok=' + encodeURIComponent('Akses petugas dicabut'))
    : balik('err=' + encodeURIComponent(hasil.alasan));
}
