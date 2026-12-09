import crypto from 'node:crypto';
import type { Db } from './db.ts';

/* Kunci tamu bertanda tangan untuk tautan /{slug}?to=nama.

   Token asli tamu tidak boleh ikut dirender di halaman nama: kalau bocor, siapa pun
   bisa memakai rute QR. Sebagai gantinya form membawa kunci ini, dan API menukarnya
   kembali menjadi token di server. Prefix "~" sengaja tidak cocok dengan pola token. */

const PREFIX = '~v1';

function rahasia(): string {
  return process.env.KUNCI_TAMU_SECRET || process.env.SESSION_SECRET || 'nusainvite-dev-kunci-tamu';
}

function tanda(projectId: number | string, guestId: number | string): string {
  return crypto
    .createHmac('sha256', rahasia())
    .update(`v1:${projectId}:${guestId}`)
    .digest('base64url')
    .slice(0, 22);
}

export function buatKunciTamu(projectId: number | string, guestId: number | string): string {
  return `${PREFIX}.${projectId}.${guestId}.${tanda(projectId, guestId)}`;
}

export function bacaKunciTamu(kunci: string): { projectId: number; guestId: string } | null {
  const m = /^~v1\.(\d+)\.(\d+)\.([A-Za-z0-9_-]{16,32})$/.exec(String(kunci ?? ''));
  if (!m) return null;
  const [, projectId, guestId, sig] = m;
  const harap = tanda(projectId, guestId);
  const a = Buffer.from(sig);
  const b = Buffer.from(harap);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  return { projectId: Number(projectId), guestId };
}

/* Tukar kunci bertanda tangan menjadi token tamu yang sebenarnya. */
export async function tokenDariKunci(db: Db, kunci: string): Promise<string | null> {
  const v = bacaKunciTamu(kunci);
  if (!v) return null;
  const [r] = await db.query<{ token: string }>(
    `select token from guests
      where id = $1::bigint and project_id = $2 and dihapus_pada is null`,
    [v.guestId, v.projectId],
  );
  return r?.token ?? null;
}
