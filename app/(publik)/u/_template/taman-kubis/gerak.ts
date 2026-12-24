import { acak } from '../retak-emas/retak.ts';
import type { LetakBidang } from './bidang-gl.ts';
import { BANYAK, TITIK, titikLukis, type NamaLukis } from './bidang-lukis.ts';

/* Letak tiap bidang di antara dua lukisan. Tanpa DOM, supaya bisa diuji. */

export type Kotak = { x: number; y: number; w: number; h: number };
export const jepit = (v: number) => Math.max(0, Math.min(1, v));
/** Tidak pernah melewati 1: kelebihan sekecil 1e-16 pun membuat bidang dikira bayangan. */
export const halus = (v: number) => Math.min(1, v * v * v * (v * (v * 6 - 15) + 10));

/** Watak tetap tiap bidang: kapan berangkat, lewat sisi mana, dan seberapa berputar. */
export const WATAK = (() => {
  const r = acak(41);
  return Array.from({ length: BANYAK }, (_, i) => ({ tunda: r(), sisi: i % 2 ? 1 : -1, putar: (0.7 + r() * 1.9) * (r() < 0.5 ? -1 : 1), naik: r() - 0.5, jauh: r() }));
})();

/** Kotak gambar yang menutupi layar, seperti `object-fit: cover`. `py` = letak tegak 0-1. */
export function kotakPenuh(l: number, t: number, w: number, h: number, py: number): Kotak {
  const f = Math.max(l / w, t / h);
  return { x: (l - w * f) / 2, y: (t - h * f) * py, w: w * f, h: h * f };
}

const T = TITIK;
export function pusat(u: Float32Array, i: number, k: Kotak): [number, number] {
  let [x, y] = [0, 0];
  for (let j = 0; j < T; j++) { x += u[(i * T + j) * 2]; y += u[(i * T + j) * 2 + 1]; }
  return [k.x + (x / T) * k.w, k.y + (y / T) * k.h];
}

/** Tulis sudut bidang ke-i: bentuknya berangsur dari `a` ke `b`, berpusat di (x, y), berputar `r`. */
export function taruh(o: LetakBidang, i: number, ka: Kotak, kb: Kotak, bentuk: number, x: number, y: number, r: number, skala: number) {
  const [ax, ay] = pusat(o.ua, i, ka);
  const [bx, by] = pusat(o.ub, i, kb);
  const [c, s] = [Math.cos(r) * skala, Math.sin(r) * skala];
  o.dari = i * T * 2;
  for (let j = 0; j < T; j++) {
    const q = o.dari + j * 2;
    const dx = (ka.x + o.ua[q] * ka.w - ax) * (1 - bentuk) + (kb.x + o.ub[q] * kb.w - bx) * bentuk;
    const dy = (ka.y + o.ua[q + 1] * ka.h - ay) * (1 - bentuk) + (kb.y + o.ub[q + 1] * kb.h - by) * bentuk;
    o.p[j * 2] = x + dx * c - dy * s;
    o.p[j * 2 + 1] = y + dx * s + dy * c;
  }
}
export const wadah = (a: NamaLukis, b: NamaLukis): LetakBidang => ({ p: new Float32Array(T * 2), ua: titikLukis(a), ub: titikLukis(b), dari: 0, campur: 0, angkat: 0, pekat: 1 });

/** Terbang dari satu lukisan ke lukisan lain lewat tepi layar. `t` 0-1 untuk seluruh rombongan. */
export function terbang(o: LetakBidang, i: number, ka: Kotak, kb: Kotak, t: number, l: number, lewat = 0.72, besar = 0.5) {
  const w = WATAK[i];
  const u = halus(jepit(t * 1.55 - w.tunda * 0.55));
  const [ax, ay] = pusat(o.ua, i, ka);
  const [bx, by] = pusat(o.ub, i, kb);
  const s = Math.sin(Math.PI * u);
  const x = ax + (bx - ax) * u;
  const tepi = w.sisi < 0 ? l * (0.02 + w.jauh * 0.09) : l * (0.98 - w.jauh * 0.09);
  o.campur = halus(jepit((u - 0.25) * 2));
  o.angkat = Math.min(1, s * 1.7);
  o.pekat = 1;
  taruh(o, i, ka, kb, u, x + (tepi - x) * s * lewat, ay + (by - ay) * u + w.naik * 190 * s, w.putar * s, 1 + besar * s);
}

/** Datang dari luar layar (`t` 0) lalu menyusun lukisan (`t` 1). Dibaca terbalik = bubar. */
export function datang(o: LetakBidang, i: number, k: Kotak, t: number, l: number) {
  const w = WATAK[i];
  const u = halus(jepit(t * 1.6 - w.tunda * 0.6));
  const [x, y] = pusat(o.ub, i, k);
  const s = 1 - u;
  const luar = w.sisi < 0 ? -l * 0.18 : l * 1.18;
  o.campur = 1;
  o.angkat = Math.min(1, s * 2.2);
  o.pekat = jepit(u * 6);
  taruh(o, i, k, k, 1, x + (luar - x) * s, y + w.naik * 420 * s, w.putar * 1.3 * s, 1 + 0.5 * Math.min(1, s * 2));
}
