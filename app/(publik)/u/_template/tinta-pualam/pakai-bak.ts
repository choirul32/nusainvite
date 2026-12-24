'use client';

import { useCallback, useEffect, useRef, type RefObject } from 'react';
import { kurangiGerak } from '../popup-jawa/gerak';
import { Marmer, type Setelan } from './marmer';

/* Bak tinta yang hidup di dalam undangan (nama tamu, doa, lembar buatan tamu). WebGL baru dibuat saat baknya
   hampir terlihat, dan hanya menggambar saat ada yang berubah. Tanpa WebGL, wadahnya mendapat kelas tp-tanpa. */
type Opsi = { lukis: () => Setelan; /** Dipanggil saat bak siap atau berganti ukuran. */ siap?: (b: Marmer, w: number, h: number) => void };

export function useBak(ref: RefObject<HTMLElement | null>, opsi: Opsi) {
  const o = useRef(opsi);
  useEffect(() => { o.current = opsi; });
  const m = useRef({ bak: null as Marmer | null, w: 0, h: 0, bingkai: 0, gerak: 0 });
  const gambar = useCallback(() => { m.current.bak?.gambar(o.current.lukis()); }, []);
  const minta = useCallback(() => {
    const q = m.current;
    if (!q.bingkai && !q.gerak) q.bingkai = requestAnimationFrame(() => { q.bingkai = 0; gambar(); });
  }, [gambar]);
  /** Panggil `langkah(0..1)` tiap bingkai selama `ms`, lalu gambar. Gerak dikurangi: langsung ke akhir. */
  const mainkan = useCallback((ms: number, langkah: (p: number) => void, usai?: () => void) => {
    const q = m.current;
    cancelAnimationFrame(q.gerak);
    if (kurangiGerak()) { langkah(1); q.gerak = 0; gambar(); usai?.(); return; }
    const t0 = performance.now();
    const satu = (t: number) => {
      const p = Math.min(1, Math.max(0, (t - t0) / ms));
      langkah(p); gambar();
      if (p < 1) q.gerak = requestAnimationFrame(satu); else { q.gerak = 0; usai?.(); }
    };
    q.gerak = requestAnimationFrame(satu);
  }, [gambar]);

  useEffect(() => {
    const [induk, q] = [ref.current, m.current];
    if (!induk) return;
    const el = document.createElement('canvas');
    const ukur = () => {
      const [w, h] = [induk.clientWidth, induk.clientHeight];
      if (!q.bak || !w || (w === q.w && h === q.h)) return;
      q.w = w; q.h = h;
      q.bak.ukuran(w, h, Math.min(1.75, window.devicePixelRatio || 1));
      o.current.siap?.(q.bak, w, h);
      gambar();
    };
    const io = new IntersectionObserver((e) => {
      if (!e[e.length - 1].isIntersecting || q.bak) return;
      try { q.bak = new Marmer(el); induk.prepend(el); induk.classList.add('tp-siap'); ukur(); } catch { induk.classList.add('tp-tanpa'); io.disconnect(); }
    }, { rootMargin: '50% 0px' });
    const ro = new ResizeObserver(ukur);
    io.observe(induk); ro.observe(induk);
    return () => { io.disconnect(); ro.disconnect(); cancelAnimationFrame(q.bingkai); cancelAnimationFrame(q.gerak); q.bingkai = 0; q.gerak = 0; q.bak?.lepas(); q.bak = null; q.w = 0; el.remove(); };
  }, [ref, gambar]);

  return { m, minta, mainkan, gambar };
}
