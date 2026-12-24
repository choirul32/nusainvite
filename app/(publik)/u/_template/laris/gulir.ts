'use client';

import { useEffect, type RefObject } from 'react';
import { kurangiGerak } from '../popup-jawa/gerak';

/* Gerak yang mengikuti guliran. Satu pendengar untuk semua elemen, dan hanya elemen yang sedang di layar
   yang dihitung. `p` 0 = elemen baru muncul di tepi bawah layar, 1 = sudah lewat di tepi atas. */

type Butir = { el: HTMLElement; gambar: (p: number) => void; tampak: boolean };
const semua = new Set<Butir>();
let bingkai = 0;

function hitung() {
  bingkai = 0;
  const t = window.innerHeight;
  /* Baca semua dulu, baru tulis, supaya tata letak tidak dihitung berulang. */
  const daftar = [...semua].filter((b) => b.tampak).map((b) => { const r = b.el.getBoundingClientRect(); return [b, (t - r.top) / (t + r.height)] as const; });
  for (const [b, p] of daftar) b.gambar(Math.max(0, Math.min(1, p)));
}
const minta = () => { if (!bingkai) bingkai = requestAnimationFrame(hitung); };

/** `gambar` harus tetap (di luar komponen atau useCallback). Bila gerak dikurangi: dipanggil sekali dengan 0,5. */
export function useGulir(ref: RefObject<HTMLElement | null>, gambar: (p: number, el: HTMLElement) => void) {
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (kurangiGerak()) { gambar(0.5, el); return; }
    const b: Butir = { el, gambar: (p) => gambar(p, el), tampak: false };
    const io = new IntersectionObserver((e) => { b.tampak = e[e.length - 1].isIntersecting; if (b.tampak) minta(); }, { rootMargin: '10% 0px' });
    if (!semua.size) { window.addEventListener('scroll', minta, { passive: true }); window.addEventListener('resize', minta); }
    semua.add(b); io.observe(el);
    return () => {
      io.disconnect(); semua.delete(b);
      if (!semua.size) { window.removeEventListener('scroll', minta); window.removeEventListener('resize', minta); }
    };
  }, [ref, gambar]);
}
