import crypto from 'node:crypto';

export type Sesi = { tgId: number; nama: string; projectId: number; peran: 'pemilik' | 'petugas'; exp: number };

const b64 = (b: Buffer) => b.toString('base64url');

/* Cookie sesi bertanda tangan: payload base64url + HMAC-SHA256.
   Tidak memakai JWT agar tidak ada pustaka tambahan dan bisa dicabut dengan mengganti secret. */
export function tandatanganiSesi(sesi: Omit<Sesi, 'exp'>, secret: string, umurHari = 30): string {
  const payload: Sesi = { ...sesi, exp: Math.floor(Date.now() / 1000) + umurHari * 86400 };
  const isi = b64(Buffer.from(JSON.stringify(payload)));
  const sig = b64(crypto.createHmac('sha256', secret).update(isi).digest());
  return `${isi}.${sig}`;
}

export function bacaSesi(token: string | undefined, secret: string, sekarangDetik = Math.floor(Date.now() / 1000)): Sesi | null {
  if (!token || !secret) return null;
  const [isi, sig] = token.split('.');
  if (!isi || !sig) return null;

  const diharapkan = b64(crypto.createHmac('sha256', secret).update(isi).digest());
  const a = Buffer.from(sig);
  const b = Buffer.from(diharapkan);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;

  try {
    const sesi = JSON.parse(Buffer.from(isi, 'base64url').toString('utf8')) as Sesi;
    if (!sesi || typeof sesi.exp !== 'number' || sesi.exp < sekarangDetik) return null;
    return sesi;
  } catch {
    return null;
  }
}

export const NAMA_COOKIE = 'bp_sesi';
