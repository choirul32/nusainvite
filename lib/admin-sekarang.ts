import { cookies } from 'next/headers';
import { getDb, dbSiap } from './db';
import { bacaCookieAdmin, COOKIE_ADMIN } from './sesi-admin.ts';
import { ambilAdmin } from './auth-admin.ts';

/* Sesi dashboard admin (email + sandi). Dicek ulang ke DB tiap request supaya
   menonaktifkan admin langsung berlaku tanpa menunggu cookie kedaluwarsa. */
export async function sesiAdminBaru() {
  if (!dbSiap()) return null;
  const c = await cookies();
  const s = bacaCookieAdmin(c.get(COOKIE_ADMIN)?.value, process.env.SESSION_SECRET || '');
  if (!s) return null;
  const db = await getDb();
  const admin = await ambilAdmin(db, s.id);
  return admin ? { admin, db } : null;
}
