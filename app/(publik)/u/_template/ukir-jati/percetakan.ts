import { BengkelManual } from './manual';
import { Bengkel, type Susunan, type Ukiran } from './mesin';
import { bahan, muat, type Bahan } from './motif';

/* Antrean cetak: satu ukiran per bingkai, supaya halaman tetap lancar saat digulir. */

let toko: Promise<Bengkel | BengkelManual> | null = null;
/** Bengkel bersama. Bila konteks WebGL hilang, dibuat yang baru. */
export async function bengkel(): Promise<Bengkel | BengkelManual> {
  if (toko && (await toko).mati) toko = null;
  toko ??= muat('kayu').then((k) => { try { return new Bengkel(k); } catch { return new BengkelManual(k); } });
  return toko;
}

type Kerja = () => void | Promise<unknown>;
const antre: Kerja[] = [];
let bingkai = 0;
let sibuk = false;
const lanjut = () => { sibuk = false; if (antre.length && !bingkai) bingkai = requestAnimationFrame(kerjakan); };
/* Kerja berikutnya menunggu yang ini selesai, supaya dua ukiran tidak disusun di bingkai yang sama. */
function kerjakan() {
  bingkai = 0; sibuk = true;
  Promise.resolve(antre.shift()?.()).then(lanjut, lanjut);
}
/** Beri kesempatan peramban menggambar sebelum langkah berat berikutnya. */
export const napas = () => new Promise<void>((r) => { let sudah = false; const usai = () => { if (!sudah) { sudah = true; r(); } }; requestAnimationFrame(usai); setTimeout(usai, 120); });
export function antrekan(k: Kerja): () => void {
  antre.push(k);
  if (!bingkai && !sibuk) bingkai = requestAnimationFrame(kerjakan);
  return () => { const i = antre.indexOf(k); if (i >= 0) antre.splice(i, 1); };
}

/** Kerapatan cetak: cukup tajam, tetapi hemat memori untuk papan yang besar. */
export const rapat = (w: number, h: number, luas = 480_000, maks = 1.5) => Math.min(maks, Math.max(1, window.devicePixelRatio || 1), Math.sqrt(luas / (w * h)));
export const hurufSiap = () => (document.fonts?.load("700 40px 'UJ Almendra'", 'Aa0') ?? Promise.resolve()).catch(() => null);

export async function siapkan(buat: (b: Bahan, titik: number) => Susunan, titik: number, lukisan?: string, warna?: string): Promise<Ukiran> {
  const [b, m, l, w] = await Promise.all([bahan(), bengkel(), lukisan ? muat(lukisan) : undefined, warna ? muat(warna) : undefined]);
  const s = buat({ ...b, lukisan: l, warna: w }, titik);
  await napas();
  const u = m.siapkan(s);
  await napas();
  return u;
}
