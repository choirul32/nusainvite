'use client';
/* eslint-disable @next/next/no-img-element */

import { useEffect, useRef } from 'react';
import { kurangiGerak } from '../popup-jawa/gerak';
import { muatGambar } from '../taman/mesin-hampar';
import { KUPU, MADU } from './aset';

type Kupu = { x: number; y: number; vx: number; vy: number; tx: number; ty: number; ganti: number; fase: number; g: number; u: number };

/** Air terjun, burung madu, dan kawanan kupu-kupu yang mendatangi jari. */
export default function Rimba() {
  const kanvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const el = kanvas.current;
    const c = el?.getContext('2d');
    if (!el || !c || kurangiGerak()) return;
    let [bingkai, lalu, terlihat, hidup] = [0, 0, false, true];
    let gambar: (HTMLImageElement | null)[] = [];
    let jari: { x: number; y: number; t: number } | null = null;
    const f = Math.min(2, window.devicePixelRatio || 1);
    const ukur = () => { el.width = Math.round(el.clientWidth * f); el.height = Math.round(el.clientHeight * f); };
    ukur();
    const isi: Kupu[] = Array.from({ length: 8 }, (_, i) => ({ x: ((i * 0.37) % 1) * el.clientWidth, y: (0.12 + ((i * 0.23) % 0.5)) * el.clientHeight, vx: 0, vy: 0, tx: 0, ty: 0, ganti: 0, fase: i * 1.9, g: i % 4, u: 26 + ((i * 17) % 22) }));
    const langkah = (kini: number) => {
      bingkai = 0;
      if (!hidup || !terlihat) return;
      const dt = Math.min(0.04, (kini - lalu) / 1000);
      lalu = kini;
      const [L, T] = [el.clientWidth, el.clientHeight];
      if (jari && kini - jari.t > 3200) jari = null;
      c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, el.width, el.height);
      isi.forEach((k, i) => {
        if (jari) { const s = kini / 900 + i * 0.785; k.tx = jari.x + Math.cos(s) * (38 + i * 7); k.ty = jari.y + Math.sin(s * 1.3) * (30 + i * 5); } else if (kini > k.ganti) { k.ganti = kini + 1800 + Math.random() * 3000; k.tx = L * (0.05 + Math.random() * 0.9); k.ty = T * (0.06 + Math.random() * 0.56); }
        k.vx += ((k.tx - k.x) * 1.5 - k.vx * 1.9 + Math.sin(kini / 210 + k.fase) * 130) * dt;
        k.vy += ((k.ty - k.y) * 1.5 - k.vy * 1.9 + Math.cos(kini / 170 + k.fase * 2) * 170) * dt;
        const v = Math.hypot(k.vx, k.vy);
        const kunci = Math.min(1, 210 / Math.max(1, v));
        k.x += k.vx * kunci * dt; k.y += k.vy * kunci * dt;
        const im = gambar[k.g];
        if (!im) return;
        const kepak = 0.2 + 0.8 * Math.abs(Math.sin(kini / 78 + k.fase));
        const h = (k.u * im.height) / im.width;
        c.setTransform(f, 0, 0, f, k.x * f, k.y * f);
        c.rotate(Math.max(-0.9, Math.min(0.9, k.vx / 130)));
        c.scale(kepak, 1);
        c.drawImage(im, -k.u / 2, -h / 2, k.u, h);
      });
      bingkai = requestAnimationFrame(langkah);
    };
    const jalan = () => { if (!bingkai && terlihat && hidup) { lalu = performance.now(); bingkai = requestAnimationFrame(langkah); } };
    const sentuh = (e: PointerEvent) => { const r = el.getBoundingClientRect(); if (e.clientY < r.bottom && e.clientY > r.top) jari = { x: e.clientX - r.left, y: e.clientY - r.top - 20, t: performance.now() }; };
    void Promise.all(KUPU.map((k) => muatGambar(k.src))).then((x) => { gambar = x; });
    const io = new IntersectionObserver((e) => { terlihat = e[e.length - 1].isIntersecting; jalan(); });
    io.observe(el);
    window.addEventListener('resize', ukur);
    window.addEventListener('pointermove', sentuh, { passive: true });
    window.addEventListener('pointerdown', sentuh, { passive: true });
    return () => { hidup = false; cancelAnimationFrame(bingkai); io.disconnect(); window.removeEventListener('resize', ukur); window.removeEventListener('pointermove', sentuh); window.removeEventListener('pointerdown', sentuh); };
  }, []);
  return (
    <>
      <div className="ra-terjun" aria-hidden="true"><i /><i /></div><i className="ra-embun" aria-hidden="true" />
      <i className="ra-madu" aria-hidden="true"><img src={MADU[0].src} alt="" draggable={false} /><img src={MADU[2].src} alt="" draggable={false} /></i>
      <canvas ref={kanvas} className="ra-kawanan" aria-hidden="true" />
    </>
  );
}
