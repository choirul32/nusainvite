'use client';

import { useSyncExternalStore } from 'react';
import { kurangiGerak } from '../popup-jawa/gerak';
import { Sutra } from './sutra';

/* Satu WebGL untuk semua kain kecil di halaman (pita dan penutup foto): tiap kain digambar di sini lalu
   disalin ke kanvas 2D miliknya. Pengatur giliran menjaga paling banyak dua kanvas bergerak bersamaan. */

let mesin: Sutra | null | undefined;
export function sutraBersama(): Sutra | null {
  if (mesin === undefined) {
    try {
      const el = document.createElement('canvas');
      mesin = new Sutra(el);
      el.addEventListener('webglcontextlost', () => { mesin = null; });
    } catch { mesin = null; }
  }
  return mesin;
}

const kosong = () => () => {};
/** Benar di klien bila kain boleh bergerak dan WebGL tersedia. */
export const useAdaKain = () => useSyncExternalStore(kosong, () => sutraBersama() !== null, () => false);
export const useBisaKain = () => useSyncExternalStore(kosong, () => !kurangiGerak() && sutraBersama() !== null, () => false);

const antrean: (() => boolean)[] = [];
/** Pekerjaan berat dicicil: satu potong per bingkai, bergantian. `potong` mengembalikan true bila selesai. */
export function cicil(potong: () => boolean): void {
  antrean.push(potong);
  if (antrean.length > 1) return;
  const jalankan = () => { if (antrean[0]?.()) antrean.shift(); if (antrean.length) requestAnimationFrame(jalankan); };
  requestAnimationFrame(jalankan);
}

/** Penutup foto yang sedang jatuh. `penting` 0 = belum giliran; `gambar` mengembalikan false bila selesai. */
export type Kerja = { penting: () => number; gambar: (dt: number) => boolean | void };
const semua = new Set<Kerja>();
const pita = new Set<(t: number, laju: number) => void>();
const MUAT = 2;
/* Semua pita memakai satu jam, supaya potongannya tetap bertemu di sambungan bagian. */
export const jam = { t: 0, laju: 0 };
let pitaLalu = 0;
let [bingkai, lalu, gulir] = [0, 0, 0];

function putar(kini: number) {
  bingkai = semua.size + pita.size ? requestAnimationFrame(putar) : 0;
  const dt = Math.min(0.05, (kini - lalu) / 1000);
  /* Kain kecil cukup ±60 bingkai per detik di layar 120 Hz. */
  if (dt < 0.013) return;
  lalu = kini;
  const y = window.scrollY; jam.laju += ((y - gulir) * 0.02 - jam.laju) * Math.min(1, dt * 5); gulir = y;
  const giliran = [...semua].map((k) => [k, k.penting()] as const).filter(([, p]) => p > 0).sort((a, b) => b[1] - a[1]).slice(0, MUAT);
  for (const [k] of giliran) if (k.gambar(dt) === false) semua.delete(k);
  /* Pita berhenti sebentar selama ada foto yang tersingkap. */
  if (giliran.length) return;
  /* Pita cukup ±30 bingkai per detik; saat digulir ia ikut halaman tanpa digambar ulang. */
  const dp = Math.min(0.08, (kini - pitaLalu) / 1000);
  if (dp < 0.03) return;
  pitaLalu = kini;
  jam.t += dp * (0.32 + Math.min(1.6, Math.abs(jam.laju)));
  for (const g of pita) g(jam.t, jam.laju);
}
const jalan = () => { if (!bingkai) { lalu = performance.now(); gulir = window.scrollY; bingkai = requestAnimationFrame(putar); } };
export function daftarkanKerja(k: Kerja): () => void { semua.add(k); jalan(); return () => { semua.delete(k); }; }
/** Pita yang sedang terlihat; `gambar` dipanggil bersama-sama tiap bingkai. */
export function daftarkanPita(gambar: (t: number, laju: number) => void): () => void { pita.add(gambar); jalan(); return () => { pita.delete(gambar); }; }
