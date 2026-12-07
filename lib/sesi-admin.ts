import { createHmac, timingSafeEqual } from 'node:crypto';

/* Cookie sesi admin v2: payload base64url + HMAC-SHA256.
   Dipisah dari lib/session.ts (sesi Telegram) supaya dua jalur auth tidak saling mengunci. */

export const COOKIE_ADMIN = 'nx_admin';
export type SesiAdmin = { id: string; email: string; nama: string; exp: number };

const b64 = (b: Buffer) => b.toString('base64url');

function tanda(isi: string, secret: string): string {
  return b64(createHmac('sha256', secret).update(isi).digest());
}

export function buatCookieAdmin(s: Omit<SesiAdmin, 'exp'>, secret: string, umurHari = 7): string {
  const payload: SesiAdmin = { ...s, exp: Math.floor(Date.now() / 1000) + umurHari * 86400 };
  const isi = b64(Buffer.from(JSON.stringify(payload)));
  return `${isi}.${tanda(isi, secret)}`;
}

export function bacaCookieAdmin(nilai: string | undefined, secret: string, sekarang = Math.floor(Date.now() / 1000)): SesiAdmin | null {
  if (!nilai || !secret) return null;
  const [isi, sig] = String(nilai).split('.');
  if (!isi || !sig) return null;

  const harap = tanda(isi, secret);
  const a = Buffer.from(sig);
  const b = Buffer.from(harap);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;

  try {
    const s = JSON.parse(Buffer.from(isi, 'base64url').toString('utf8')) as SesiAdmin;
    if (!s?.id || typeof s.exp !== 'number' || s.exp < sekarang) return null;
    return s;
  } catch {
    return null;
  }
}
