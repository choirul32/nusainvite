import { cookies } from 'next/headers';
import { bacaSesi, NAMA_COOKIE, type Sesi } from './session';
import { sesiSah } from './anggota';
import { getDb, dbSiap } from './db';
import type { Db } from './db';

type Hasil = { sesi: Sesi; db: Db } | null;

/* Sesi yang masih sah (admin atau petugas, tidak dicabut), atau null. */
export async function sesiPengelola(): Promise<Hasil> {
  const c = await cookies();
  const sesi = bacaSesi(c.get(NAMA_COOKIE)?.value, process.env.SESSION_SECRET || '');
  if (!sesi || !dbSiap()) return null;
  const db = await getDb();
  return (await sesiSah(db, sesi)) ? { sesi, db } : null;
}

/* Admin yang sudah memilih acara (projectId > 0). Dipakai semua route pengelolaan acara. */
export async function sesiAdmin(): Promise<Hasil> {
  const s = await sesiPengelola();
  return s && s.sesi.peran === 'admin' && s.sesi.projectId > 0 ? s : null;
}

/* Admin tanpa harus memilih acara (projectId boleh 0), mis. halaman daftar semua acara. */
export async function sesiAdminBebas(): Promise<Hasil> {
  const s = await sesiPengelola();
  return s && s.sesi.peran === 'admin' ? s : null;
}

/* Yang boleh check-in: admin dengan acara terpilih, atau petugas. */
export async function sesiCheckin(): Promise<Hasil> {
  const s = await sesiPengelola();
  if (!s) return null;
  if (s.sesi.peran === 'petugas') return s;
  return s.sesi.peran === 'admin' && s.sesi.projectId > 0 ? s : null;
}
