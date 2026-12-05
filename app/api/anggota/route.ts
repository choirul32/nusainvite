import { NextResponse } from 'next/server';
import { sesiAdmin } from '@/lib/pengelola';
import { tambahAnggota, hapusAnggota } from '@/lib/anggota';
import { gagal, berhasil } from '@/lib/http';
import { catatLog } from '@/lib/log';
import { sinkronPerintah } from '@/lib/bot';
import { modeUjiDiizinkan } from '@/lib/mode-uji';

export const dynamic = 'force-dynamic';

/* Kelola petugas acara (undang / cabut). Hanya admin.
   Menerima form (redirect balik ke tab Acara) maupun JSON. */
export async function POST(req: Request) {
  const json = (req.headers.get('content-type') || '').includes('application/json');
  const balik = (q: string) => NextResponse.redirect(new URL(`/app?tab=acara&${q}`, req.url), 303);

  const s = await sesiAdmin();
  if (!s) return json ? gagal('Belum masuk sebagai admin', 401) : NextResponse.redirect(new URL('/app', req.url), 303);
  const { sesi, db } = s;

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

  const hasil =
    aksi === 'tambah'
      ? await tambahAnggota(db, sesi.projectId, { tgId: Number(tgId), nama })
      : aksi === 'cabut'
        ? await hapusAnggota(db, sesi.projectId, Number(tgId))
        : { ok: false as const, alasan: 'aksi tidak dikenal' };

  // Daftar "/" petugas ikut berubah (tambah: daftar petugas, cabut: kembali ke tamu).
  if (hasil.ok && process.env.TELEGRAM_BOT_TOKEN && Number(tgId) > 0) {
    await sinkronPerintah({
      db, appUrl: process.env.APP_URL || '', botToken: process.env.TELEGRAM_BOT_TOKEN,
      adminTgId: process.env.ADMIN_TG_ID ? Number(process.env.ADMIN_TG_ID) : undefined, allowTestMode: modeUjiDiizinkan(),
    }, Number(tgId)).catch(() => undefined);
  }

  catatLog(hasil.ok ? 'info' : 'warn', `anggota.${aksi}`, { projectId: sesi.projectId, aktor: sesi.tgId, ok: hasil.ok });

  if (json) return hasil.ok ? berhasil() : gagal(hasil.alasan);
  return hasil.ok
    ? balik(aksi === 'tambah' ? 'ok=' + encodeURIComponent('Petugas ditambahkan') : 'ok=' + encodeURIComponent('Akses petugas dicabut'))
    : balik('err=' + encodeURIComponent(hasil.alasan));
}
