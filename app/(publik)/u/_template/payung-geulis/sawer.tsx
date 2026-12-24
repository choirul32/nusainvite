'use client';

import { useCallback, useEffect, useRef } from 'react';
import { kurangiGerak } from '../popup-jawa/gerak';
import { SAMPING, SAWER } from './aset';
import { bunyiKoin } from './bunyi';

/* Mainan sawer: koin, permen, beras, dan bunga jatuh lalu memantul di kubah payung. Kubah dihitung
   sebagai setengah elips yang mengikuti letak gambar payung. */

type Benda = { g: number; x: number; y: number; vx: number; vy: number; u: number; r: number; vr: number };
const GRAVITASI = 1100;

export default function Sawer() {
  const kotak = useRef<HTMLDivElement>(null);
  const kanvas = useRef<HTMLCanvasElement>(null);
  const payung = useRef<HTMLImageElement>(null);
  const benda = useRef<Benda[]>([]);
  const gambar = useRef<HTMLImageElement[]>([]);
  const bingkai = useRef(0);

  const jalan = useCallback(() => {
    if (bingkai.current) return;
    const c = kanvas.current;
    const p = payung.current;
    const g = c?.getContext('2d');
    if (!c || !p || !g) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const [l, t] = [c.clientWidth, c.clientHeight];
    c.width = l * dpr; c.height = t * dpr;
    const k0 = c.getBoundingClientRect();
    const kp = p.getBoundingClientRect();
    const cx = kp.x - k0.x + kp.width / 2;
    const cy = kp.y - k0.y + kp.height * 0.4;
    const [a, b] = [kp.width * 0.49, kp.height * 0.33];
    let lalu = performance.now();
    let bunyi = 0;
    const langkah = (kini: number) => {
      const dt = Math.min(0.03, (kini - lalu) / 1000);
      lalu = kini;
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.clearRect(0, 0, c.width, c.height);
      benda.current = benda.current.filter((o) => {
        o.vy += GRAVITASI * dt;
        o.x += o.vx * dt; o.y += o.vy * dt; o.r += o.vr * dt;
        const [nx, ny] = [(o.x - cx) / a, (o.y - cy) / b];
        const e = nx * nx + ny * ny;
        if (o.y < cy && e < 1) {
          /* Dorong ke permukaan kubah lalu pantulkan sepanjang garis normal. */
          const s = 1 / Math.sqrt(e || 0.001);
          o.x = cx + (o.x - cx) * s; o.y = cy + (o.y - cy) * s;
          const [mx, my] = [nx / a, ny / b];
          const m = Math.hypot(mx, my) || 1;
          const laju = (o.vx * mx + o.vy * my) / m;
          if (laju < 0) {
            const pantul = laju < -140 ? 1.42 : 1;
            o.vx -= (pantul * laju * mx) / m; o.vy -= (pantul * laju * my) / m;
            o.vr = o.vx / 26;
            if (laju < -260 && kini - bunyi > 70) { bunyi = kini; bunyiKoin(); }
          }
        }
        const im = gambar.current[o.g];
        if (im?.complete && im.naturalWidth) {
          g.setTransform(Math.cos(o.r) * dpr, Math.sin(o.r) * dpr, -Math.sin(o.r) * dpr, Math.cos(o.r) * dpr, o.x * dpr, o.y * dpr);
          g.drawImage(im, -o.u / 2, (-o.u * im.height) / im.width / 2, o.u, (o.u * im.height) / im.width);
        }
        return o.y < t + 50;
      });
      bingkai.current = benda.current.length > 0 ? requestAnimationFrame(langkah) : 0;
    };
    bingkai.current = requestAnimationFrame(langkah);
  }, []);

  const tabur = useCallback(() => {
    if (kurangiGerak()) return;
    const l = kanvas.current?.clientWidth ?? 0;
    const lebar = Math.min(l, 420);
    for (let i = 0; i < 30; i++) {
      const g = (i * 5 + Math.floor(Math.random() * 3)) % SAWER.length;
      const [a, b] = SAWER[g].ukuran;
      benda.current.push({
        g, x: l / 2 + (Math.random() - 0.5) * lebar * 0.92, y: -20 - i * 24 - Math.random() * 40, vx: (Math.random() - 0.5) * 50, vy: 120,
        u: a + Math.random() * (b - a), r: Math.random() * 6, vr: (Math.random() - 0.5) * 7,
      });
    }
    payung.current?.animate([{ rotate: '0deg' }, { rotate: '-5deg' }, { rotate: '4deg' }, { rotate: '-2deg' }, { rotate: '0deg' }], { duration: 1300, delay: 350, easing: 'ease-in-out' });
    jalan();
  }, [jalan]);

  useEffect(() => {
    gambar.current = SAWER.map((s) => { const im = new Image(); im.src = s.src; return im; });
    const el = kotak.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { io.disconnect(); tabur(); } }, { threshold: 0.65 });
    io.observe(el);
    return () => { io.disconnect(); cancelAnimationFrame(bingkai.current); bingkai.current = 0; benda.current = []; };
  }, [tabur]);

  return (
    <>
      <div ref={kotak} className="pg-sawer">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img ref={payung} src={SAMPING[0].src} alt="" width={SAMPING[0].w} height={SAMPING[0].h} draggable={false} />
        <canvas ref={kanvas} aria-hidden="true" />
      </div>
      <div className="pg-tabur ad-m">
        <p>Saweran ditabur sebagai harapan akan rumah tangga yang berkecukupan.</p>
        <button className="ad-tombol" type="button" onClick={tabur}>Tabur sawer</button>
      </div>
    </>
  );
}
