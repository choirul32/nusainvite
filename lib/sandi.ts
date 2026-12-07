import { randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';

/* Sandi admin disimpan sebagai scrypt. Parameter ditulis di dalam hash supaya bisa
   dinaikkan nanti tanpa mematahkan sandi lama. */

const N = 16384;
const r = 8;
const p = 1;
const PANJANG = 64;

export function hashSandi(sandi: string, garam = randomBytes(16).toString('hex')): string {
  const h = scryptSync(String(sandi).normalize('NFKC'), garam, PANJANG, { N, r, p }).toString('hex');
  return `scrypt$${N}$${r}$${p}$${garam}$${h}`;
}

export function periksaSandi(sandi: string, tersimpan: string): boolean {
  const bagian = String(tersimpan || '').split('$');
  if (bagian.length !== 6) return false;
  const [jenis, n, rr, pp, garam, hash] = bagian;
  if (jenis !== 'scrypt' || !garam || !hash) return false;
  const biaya = { N: Number(n), r: Number(rr), p: Number(pp) };
  if (!Number.isInteger(biaya.N) || !Number.isInteger(biaya.r) || !Number.isInteger(biaya.p)) return false;

  let h: Buffer;
  try {
    h = scryptSync(String(sandi).normalize('NFKC'), garam, PANJANG, biaya);
  } catch {
    return false;
  }
  const a = Buffer.from(hash, 'hex');
  return a.length === h.length && timingSafeEqual(a, h);
}

/* Aturan minimum yang bisa dijelaskan ke admin baru. Null = sandi diterima. */
export function sandiCukupKuat(sandi: string): string | null {
  const s = String(sandi || '');
  if (s.length < 10) return 'Kata sandi minimal 10 karakter';
  if (!/[a-zA-Z]/.test(s) || !/[0-9]/.test(s)) return 'Kata sandi harus berisi huruf dan angka';
  return null;
}
