import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { bacaSesi, NAMA_COOKIE } from '@/lib/session';
import { sesiSah } from '@/lib/anggota';
import { getDb, dbSiap } from '@/lib/db';
import { tamuBelumJawab, statusPengingat, catatPengingat } from '@/lib/pengingat';

export const dynamic = 'force-dynamic';

/* Catat bahwa pemilik sudah mengirim pengingat ke tamu yang belum menjawab.
   Dibatasi sekali per 3 hari; teks pesannya dirakit di halaman dashboard. */
export async function POST(req: Request) {
  const balik = (q: string) => NextResponse.redirect(new URL(`/app?tab=ringkasan&${q}`, req.url), 303);

  const c = await cookies();
  const sesi = bacaSesi(c.get(NAMA_COOKIE)?.value, process.env.SESSION_SECRET || '');
  if (!sesi) return NextResponse.redirect(new URL('/app', req.url), 303);
  if (sesi.peran !== 'pemilik') return balik('err=' + encodeURIComponent('Hanya pemilik yang bisa mengirim pengingat'));
  if (!dbSiap()) return balik('err=' + encodeURIComponent('Database belum siap'));

  const db = await getDb();
  if (!(await sesiSah(db, sesi))) return balik('err=' + encodeURIComponent('Akses sudah dicabut'));

  const daftar = await tamuBelumJawab(db, sesi.projectId, process.env.APP_URL || '', 500);
  if (daftar.length === 0) return balik('ok=' + encodeURIComponent('Semua tamu sudah menjawab RSVP'));

  const st = await statusPengingat(db, sesi.projectId);
  if (!st.boleh && st.bolehPada) {
    const kapan = new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'long', timeZone: 'Asia/Jakarta' }).format(new Date(st.bolehPada));
    return balik('err=' + encodeURIComponent(`Pengingat terakhir baru dikirim. Bisa lagi mulai ${kapan}.`));
  }

  await catatPengingat(db, sesi.projectId, daftar.length);
  return balik('ok=' + encodeURIComponent(`Pengingat dicatat untuk ${daftar.length} tamu. Teksnya ada di kartu Pengingat.`));
}
