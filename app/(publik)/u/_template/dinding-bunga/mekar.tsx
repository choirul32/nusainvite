'use client';

import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { kurangiGerak } from '../popup-jawa/gerak';
import { MOTIF, type Kode } from './motif';
import { acak } from './sobek';

type Bunga = { x: number; y: number; w: number; h: number; s: number; r: number };

/** Bunga yang keluar dari cetakannya. Tiap potongan tepat menutupi bunga yang sama di kertas dinding, lalu terangkat
    saat terlihat. `padat` = banyaknya, 1 = biasa. */
export default function Mekar({ motif, benih = 1, padat = 1 }: { motif: Kode; benih?: number; padat?: number }) {
  const el = useRef<HTMLDivElement>(null);
  const [daftar, setDaftar] = useState<Bunga[]>([]);
  const m = MOTIF[motif];
  useEffect(() => {
    const w = el.current;
    if (!w) return;
    let [l, t, dekat] = [0, 0, false];
    const susun = () => {
      const [a, b] = [w.clientWidth, w.clientHeight];
      if (!dekat || Math.abs(a - l) < 2 && Math.abs(b - t) < 30) return;
      l = a; t = b;
      const r = acak(benih * 31 + 7);
      const x0 = (a - m.w) / 2;
      const semua: (Bunga & { u: number })[] = [];
      for (let y = -m.h; y < b; y += m.h) for (let x = x0 - Math.ceil(x0 / m.w + 1) * m.w; x < a; x += m.w) for (const [bx, by, bw, bh, s] of m.mekar) {
        const [px, py] = [x + bx, y + by];
        const u = r();
        if (px + bw > 26 && px < a - 26 && py > 34 && py + bh < b - 6) semua.push({ x: px, y: py, w: bw, h: bh, s, r: (r() - 0.5) * 26, u });
      }
      const banyak = Math.min(34, Math.round(((a * b) / 25000) * padat));
      setDaftar(semua.sort((p, q) => p.u - q.u).slice(0, banyak));
    };
    const io = new IntersectionObserver((e) => { if (e[e.length - 1].isIntersecting) { io.disconnect(); dekat = true; w.parentElement?.setAttribute('data-dekat', ''); susun(); } }, { rootMargin: '130% 0px' });
    const ro = new ResizeObserver(susun);
    io.observe(w); ro.observe(w);
    return () => { io.disconnect(); ro.disconnect(); };
  }, [m, benih, padat]);
  useEffect(() => {
    const semua = el.current?.querySelectorAll('i');
    if (!semua?.length) return;
    if (kurangiGerak()) { semua.forEach((i) => i.setAttribute('data-timbul', '')); return; }
    const io = new IntersectionObserver((e) => { for (const x of e) if (x.isIntersecting) { x.target.setAttribute('data-timbul', ''); io.unobserve(x.target); } }, { rootMargin: '0px 0px -16% 0px' });
    semua.forEach((i) => io.observe(i));
    return () => io.disconnect();
  }, [daftar]);
  return (
    <div ref={el} className="db-mekar" aria-hidden="true" style={{ '--lembar': daftar.length ? `url(/dinding-bunga/m-${motif}.webp)` : 'none', '--lw': `${m.lw}px`, '--lh': `${m.lh}px` } as CSSProperties}>
      {daftar.map((b, i) => <i key={i} style={{ left: b.x, top: b.y, width: b.w, height: b.h, '--sx': `${-b.s}px`, '--r': `${b.r.toFixed(1)}deg`, '--t': `${(i % 5) * 90}ms` } as CSSProperties}><b /><b /></i>)}
    </div>
  );
}
