'use client';

import { useCallback, useEffect, useRef, type RefObject } from 'react';
import { kurangiGerak } from '../popup-jawa/gerak';
import { lukisEmas, type OpsiEmas } from './glasir';
import type { Jalur } from './retak';

/* Kanvas porselen: dicetak sekali saat hampir terlihat, satu per bingkai, lalu emasnya mengalir sekali saat
   bagiannya masuk layar. Setelah itu diam dan tidak memakai waktu CPU. */

const antrean: (() => void)[] = [];
let jalan = 0;
function berikut() {
  antrean.shift()?.();
  jalan = antrean.length ? requestAnimationFrame(berikut) : 0;
}
/** Jalankan pekerjaan berat bergiliran, satu tiap bingkai. */
export function antre(kerja: () => void) {
  antrean.push(kerja);
  if (!jalan) jalan = requestAnimationFrame(berikut);
}
export const kerapatan = () => Math.min(1.75, window.devicePixelRatio || 1);

type Lukis = (c: CanvasRenderingContext2D) => void;
export type Cetakan = {
  /** Lukis porselennya (tanpa emas). Daftar = dicicil satu per bingkai di kanvas yang sama. */ dasar: Lukis | Lukis[];
  jalur: Jalur[]; total: number; emas: OpsiEmas;
  /** Dilukis di atas emas setiap kali; `p` 0-1. */ atas?: (c: CanvasRenderingContext2D, p: number) => void;
};
/** `siapkan` dipanggil lagi hanya bila ukurannya berubah. Harus tetap (useCallback). */
export type OpsiCetak = {
  /** Kapan emas mengisi: saat terlihat, sudah penuh sejak awal, atau menunggu `alirkan` dipanggil. */ mulai?: 'lihat' | 'utuh' | 'tahan';
  /** Lama emas mengalir, ms. */ lama?: number;
};
export function useCetak(kotak: RefObject<HTMLElement | null>, siapkan: (l: number, t: number) => Promise<Cetakan>, { mulai: cara = 'lihat', lama = 1500 }: OpsiCetak = {}): { /** Alirkan emas dari awal. */ alirkan: () => void; /** Lukis ulang tanpa gerak, mis. setelah pilihan berganti. */ segarkan: () => void } {
  const kelar = useRef(cara === 'utuh');
  const boleh = useRef(cara !== 'tahan');
  const lagi = useRef<() => void>(() => {});
  const ulas = useRef<() => void>(() => {});
  useEffect(() => {
    const el = kotak.current;
    if (!el) return;
    const k = document.createElement('canvas');
    k.className = 're-kanvas';
    k.setAttribute('aria-hidden', 'true');
    el.prepend(k);
    let [hidup, dekat, lihat, bingkai, l, t] = [true, false, false, 0, 0, 0];
    let cetak: Cetakan | null = null;
    let simpan: HTMLCanvasElement | null = null;
    /** Porselennya sudah tercetak penuh. */ let siap = false;
    const D = kerapatan();
    const c = k.getContext('2d');
    if (!c) return;
    const gambar = (p: number, pendar: boolean) => {
      if (!cetak || !simpan) return;
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.clearRect(0, 0, k.width, k.height);
      c.drawImage(simpan, 0, 0);
      c.setTransform(D, 0, 0, D, 0, 0);
      lukisEmas(c, cetak.jalur, p >= 1 ? Infinity : p * cetak.total, { ...cetak.emas, pendar });
      cetak.atas?.(c, p);
    };
    const mengalir = () => {
      if (!siap || !cetak || !simpan || !lihat || bingkai || !boleh.current) return;
      const selesai = () => { kelar.current = true; gambar(1, false); simpan = null; bingkai = 0; };
      if (kelar.current || kurangiGerak()) { selesai(); return; }
      const t0 = performance.now();
      const langkah = (kini: number) => {
        if (!hidup) return;
        const p = Math.min(1, Math.max(0, kini - t0) / lama);
        if (p >= 1) { selesai(); return; }
        gambar(1 - (1 - p) ** 1.7, true);
        bingkai = requestAnimationFrame(langkah);
      };
      bingkai = requestAnimationFrame(langkah);
    };
    const lukisDasar = () => {
      simpan = document.createElement('canvas');
      simpan.width = k.width; simpan.height = k.height;
      const s = simpan.getContext('2d');
      if (!s || !cetak) return;
      s.setTransform(D, 0, 0, D, 0, 0);
      return { s, tahap: Array.isArray(cetak.dasar) ? cetak.dasar : [cetak.dasar] };
    };
    const lukisSemua = () => { const x = lukisDasar(); x?.tahap.forEach((f) => f(x.s)); };
    lagi.current = () => {
      kelar.current = false; boleh.current = true; lihat = true;
      if (!cetak || !siap) return;
      cancelAnimationFrame(bingkai); bingkai = 0;
      if (!simpan) lukisSemua();
      mengalir();
    };
    ulas.current = () => { if (!siap || !cetak) return; lukisSemua(); if (bingkai) return; if (kelar.current) { gambar(1, false); simpan = null; } else gambar(0, false); };
    const mulai = async () => {
      const [w, h] = [el.offsetWidth, el.offsetHeight];
      if (!dekat || !w || !h || (Math.abs(w - l) < 2 && Math.abs(h - t) < 2)) return;
      l = w; t = h;
      const baru = await siapkan(w, h);
      antre(() => {
        if (!hidup || w !== l || h !== t) return;
        cancelAnimationFrame(bingkai); bingkai = 0;
        cetak = baru; siap = false;
        k.width = Math.round(w * D); k.height = Math.round(h * D);
        const x = lukisDasar();
        if (!x) return;
        const masih = () => hidup && w === l && h === t && cetak === baru;
        x.tahap.forEach((f) => antre(() => { if (masih()) f(x.s); }));
        antre(() => {
          if (!masih()) return;
          siap = true;
          gambar(kelar.current ? 1 : 0, false);
          el.classList.add('re-tercetak');
          mengalir();
        });
      });
    };
    const io = new IntersectionObserver((e) => { if (e[e.length - 1].isIntersecting) { dekat = true; void mulai(); } }, { rootMargin: '55% 0px' });
    const io2 = new IntersectionObserver((e) => { if (e[e.length - 1].isIntersecting) { lihat = true; mengalir(); } }, { rootMargin: '0px 0px -26% 0px' });
    const ro = new ResizeObserver(() => { void mulai(); });
    io.observe(el); io2.observe(el); ro.observe(el);
    return () => { hidup = false; cancelAnimationFrame(bingkai); io.disconnect(); io2.disconnect(); ro.disconnect(); k.remove(); };
  }, [kotak, siapkan, lama]);
  return { alirkan: useCallback(() => lagi.current(), []), segarkan: useCallback(() => ulas.current(), []) };
}
