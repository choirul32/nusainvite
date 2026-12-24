'use client';

import { useEffect, useRef } from 'react';
import { kurangiGerak } from '../popup-jawa/gerak';
import { barisNama } from '../taman/baris-nama';
import { benang } from './bunyi';
import { polaNama, tusuk } from './sulam';

const LEBAR = 720;
const LAMA = 3600;

/** Nama tamu di kain: garis jelujur dulu, lalu disulam benang demi benang saat ia hadir. */
export default function NamaSulam({ nama, jadi, gerak, label }: { nama: string; jadi: boolean; gerak: boolean; label: string }) {
  const kanvas = useRef<HTMLCanvasElement>(null);
  const jarum = useRef<HTMLElement>(null);
  useEffect(() => {
    const [el, j] = [kanvas.current, jarum.current];
    const c = el?.getContext('2d');
    if (!el || !c || !j) return;
    let [hidup, bingkai] = [true, 0];
    void (document.fonts?.load("380 60px 'KS Imbue'", nama) ?? Promise.resolve()).catch(() => null).then(() => {
      if (!hidup) return;
      const p = polaNama(barisNama(nama, 13), LEBAR);
      el.width = p.w; el.height = p.h; c.clearRect(0, 0, p.w, p.h);
      p.garis(c);
      if (!jadi) return;
      const n = p.tusukan.length;
      if (!gerak || kurangiGerak()) { p.tusukan.forEach((t, i) => tusuk(c, t, i)); return; }
      const t0 = performance.now() + 700; let [i, nada] = [0, 0];
      const langkah = (kini: number) => {
        const x = Math.max(0, Math.min(1, (kini - t0) / LAMA)); const sampai = Math.floor((x < 0.5 ? 2 * x * x : 1 - 2 * (1 - x) ** 2) * n);
        for (; i < sampai; i++) tusuk(c, p.tusukan[i], i);
        const t = p.tusukan[Math.min(n - 1, i)]; const naik = i % 6 < 3;
        if (t) j.style.transform = `translate(${((naik ? t[0] : t[2]) / p.w) * el.clientWidth}px,${((naik ? t[1] : t[3]) / p.h) * el.clientHeight}px)`;
        j.style.opacity = x > 0 && x < 1 ? '1' : '0';
        if (Math.floor(x * 9) > nada) { nada = Math.floor(x * 9); benang(nada); }
        if (x < 1) bingkai = requestAnimationFrame(langkah);
      };
      bingkai = requestAnimationFrame(langkah);
    });
    return () => { hidup = false; cancelAnimationFrame(bingkai); };
  }, [nama, jadi, gerak]);
  return <div className="ks-nama"><canvas ref={kanvas} role="img" aria-label={label} /><i ref={jarum} aria-hidden="true" /></div>;
}
