'use client';
/* eslint-disable @next/next/no-img-element */

import { useEffect, useRef } from 'react';
import type { Gambar } from '../adat/rumpun';
import { antre } from '../laris/antre';
import { kurangiGerak } from '../popup-jawa/gerak';
import { KAPAS } from './aset';
import { gosok, petikan } from './bunyi';
import { jalurSapu, Pemulih } from './kusam';

/** Lukisan kecil yang datang dalam keadaan kusam; saat terlihat, kapas membersihkannya sendiri. */
export default function LukisanKecil({ g, ke }: { g: Gambar; ke: number }) {
  const kotak = useRef<HTMLDivElement>(null);
  const kotor = useRef<HTMLCanvasElement>(null);
  const kapas = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const [el, k] = [kotak.current, kotor.current];
    if (!el || !k || kurangiGerak()) return;
    let [hidup, bingkai] = [true, 0];
    let p: Pemulih | null = null;
    let minta = false;
    const mulai = () => {
      if (!p || !minta || bingkai) return;
      const m = p; const [w, h] = [m.w, m.h];
      let t0 = 0; let lalu: [number, number] = jalurSapu(0, w, h, 5); let bunyi = 0;
      el.setAttribute('data-usap', '');
      const satu = (t: number) => {
        t0 ||= t;
        const q = Math.min(1, (t - t0) / 2300);
        const [x, y] = jalurSapu(q, w, h, 5);
        m.garis(lalu[0], lalu[1], x, y, w * 0.13, 0.85); lalu = [x, y];
        if (kapas.current) kapas.current.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0)`;
        if (q * 10 > bunyi) { bunyi++; gosok(bunyi); }
        if (q < 1) bingkai = requestAnimationFrame(satu); else { el.removeAttribute('data-usap'); el.setAttribute('data-bersih', ''); petikan(ke); }
      };
      bingkai = requestAnimationFrame(satu);
    };
    const siap = new IntersectionObserver((e) => {
      if (!e[e.length - 1].isIntersecting) return;
      siap.disconnect();
      antre(async () => {
        const im = new Image(); im.src = g.src; await im.decode().catch(() => null);
        if (!hidup || !im.naturalWidth || !el.clientWidth) return;
        const d = el.querySelector<HTMLElement>('.ll-gambar') ?? el;
        p = new Pemulih(k, im, d.clientWidth, d.clientHeight, ke + 2); mulai();
      });
    }, { rootMargin: '70% 0px' });
    const lihat = new IntersectionObserver((e) => { if (e[e.length - 1].isIntersecting) { lihat.disconnect(); minta = true; mulai(); } }, { rootMargin: '0px 0px -34% 0px' });
    siap.observe(el); lihat.observe(el);
    return () => { hidup = false; siap.disconnect(); lihat.disconnect(); cancelAnimationFrame(bingkai); };
  }, [g, ke]);
  return (
    <div ref={kotak} className="ll-kecil" aria-hidden="true">
      <div className="ll-gambar"><img src={g.src} alt="" width={g.w} height={g.h} loading="lazy" draggable={false} /><canvas ref={kotor} /><span ref={kapas} className="ll-kapas ll-kapas-kecil"><img src={KAPAS.src} alt="" width={KAPAS.w} height={KAPAS.h} loading="lazy" draggable={false} /></span></div>
    </div>
  );
}
