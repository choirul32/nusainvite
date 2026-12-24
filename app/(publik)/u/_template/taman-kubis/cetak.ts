'use client';

import { useCallback, useEffect, useRef, type RefObject } from 'react';

/* Kanvas yang dilukis sekali saat hampir terlihat, dicicil satu tahap per bingkai, lalu diam. */

const antrean: (() => void)[] = [];
let jalan = 0;
function berikut() {
  antrean.shift()?.();
  jalan = antrean.length ? requestAnimationFrame(berikut) : 0;
}
function antre(kerja: () => void) {
  antrean.push(kerja);
  if (!jalan) jalan = requestAnimationFrame(berikut);
}
export const kerapatan = () => Math.min(1.7, window.devicePixelRatio || 1);
export type Lukis = (c: CanvasRenderingContext2D) => void;

/** `siapkan` harus tetap (useCallback); dipanggil lagi bila ukuran atau isinya berubah. Hasil = fungsi lukis ulang. */
export function useCetak(kotak: RefObject<HTMLElement | null>, siapkan: (l: number, t: number) => Promise<Lukis[]>): () => void {
  const lagi = useRef<() => void>(() => {});
  useEffect(() => {
    const el = kotak.current;
    if (!el) return;
    const k = document.createElement('canvas');
    k.className = 'tk-kanvas';
    k.setAttribute('aria-hidden', 'true');
    el.prepend(k);
    const c = k.getContext('2d');
    let [hidup, dekat, l, t, giliran] = [true, false, 0, 0, 0];
    const D = kerapatan();
    const mulai = async (paksa = false) => {
      const [w, h] = [el.offsetWidth, el.offsetHeight];
      if (!c || !dekat || !w || !h || (!paksa && Math.abs(w - l) < 2 && Math.abs(h - t) < 2)) return;
      l = w; t = h;
      const g = ++giliran;
      const tahap = await siapkan(w, h);
      const masih = () => hidup && g === giliran;
      /* Dilukis di kanvas cadangan supaya gambar lama tetap terlihat sampai yang baru jadi. */
      const s = document.createElement('canvas');
      const x = s.getContext('2d');
      if (!x) return;
      antre(() => { if (!masih()) return; s.width = Math.round(w * D); s.height = Math.round(h * D); x.setTransform(D, 0, 0, D, 0, 0); });
      tahap.forEach((f) => antre(() => { if (masih()) f(x); }));
      antre(() => { if (!masih()) return; k.width = s.width; k.height = s.height; c.drawImage(s, 0, 0); s.width = 0; el.classList.add('tk-tercetak'); });
    };
    lagi.current = () => { void mulai(true); };
    const io = new IntersectionObserver((e) => { if (e[e.length - 1].isIntersecting) { dekat = true; void mulai(); } }, { rootMargin: '60% 0px' });
    const ro = new ResizeObserver(() => { void mulai(); });
    io.observe(el); ro.observe(el);
    return () => { hidup = false; io.disconnect(); ro.disconnect(); k.remove(); };
  }, [kotak, siapkan]);
  return useCallback(() => lagi.current(), []);
}
