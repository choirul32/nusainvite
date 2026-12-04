import { cookies } from 'next/headers';
import { bacaSesi, NAMA_COOKIE, type Sesi } from './session';
import { sesiSah } from './anggota';
import { getDb, dbSiap } from './db';
import type { Db } from './db';

/* Sesi pemilik/petugas yang masih sah (tidak dicabut), atau null. Dipakai route dashboard. */
export async function sesiPengelola(): Promise<{ sesi: Sesi; db: Db } | null> {
  const c = await cookies();
  const sesi = bacaSesi(c.get(NAMA_COOKIE)?.value, process.env.SESSION_SECRET || '');
  if (!sesi || !dbSiap()) return null;
  const db = await getDb();
  return (await sesiSah(db, sesi)) ? { sesi, db } : null;
}
