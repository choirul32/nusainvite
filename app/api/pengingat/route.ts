import { NextResponse } from 'next/server';
import { sesiAdmin } from '@/lib/pengelola';
import { tamuBelumJawab, statusPengingat, catatPengingat } from '@/lib/pengingat';

export const dynamic = 'force-dynamic';

/* Catat bahwa pemilik sudah mengirim pengingat ke tamu yang belum menjawab.
   Dibatasi sekali per 3 hari; teks pesannya dirakit di halaman dashboard. */
export async function POST(req: Request) {
  const balik = (q: string) => NextResponse.redirect(new URL(`/app?tab=ringkasan&${q}`, req.url), 303);

  const s = await sesiAdmin();
  if (!s) return NextResponse.redirect(new URL('/app', req.url), 303);
  const { sesi, db } = s;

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
