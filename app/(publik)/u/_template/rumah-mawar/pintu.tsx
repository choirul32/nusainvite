'use client';
/* eslint-disable @next/next/no-img-element */

import { useCallback, useEffect, useRef, type PointerEvent } from 'react';
import { usePembuka } from '../adat/akar';
import { getar } from '../popup-jawa/gerak';
import type { DataSampul } from '../popup-jawa/tipe';
import { BUNGA, DAUN, GEMBOR, PINTU, TITIK } from './aset';
import { bunyiAir, suara } from './bunyi';

/* Pembuka: gembor digeser tamu di depan pintu rumah kaca. Mawar mekar di kolom yang tersiram, dari bawah
   ke atas. Cukup ramai, pintu terbuka. Tombol menyiramkannya sendiri. */

const CUKUP = 0.76;
type Tetes = { x: number; y: number; vx: number; vy: number };

export default function Pintu({ d }: { d: DataSampul }) {
  const { fase, mulai } = usePembuka();
  const kotak = useRef<HTMLDivElement>(null);
  const kanvas = useRef<HTMLCanvasElement>(null);
  const gembor = useRef<HTMLImageElement>(null);
  const k = useRef({ x: 0.66, y: 0.74, tx: 0.66, ty: 0.74, siram: false, sendiri: 0, tuang: 0, mekar: new Set<number>(), jeda: 0, air: 0, tetes: [] as Tetes[], bingkai: 0, lalu: 0, buka: false, lagu: false });

  const mekarkan = useCallback((i: number) => {
    const b = k.current;
    b.mekar.add(i);
    kotak.current?.querySelector(`[data-t="${i}"]`)?.classList.add('rm-mekar');
    kotak.current?.style.setProperty('--subur', String(b.mekar.size / TITIK.length));
    suara.langkah(b.mekar.size % 11);
    if (b.mekar.size % 3 === 0) getar(6);
  }, []);

  useEffect(() => {
    const b = k.current;
    const c = kanvas.current?.getContext('2d');
    const el = kotak.current;
    if (!c || !el || fase === 'selesai') return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const ukur = () => { if (kanvas.current) { kanvas.current.width = el.clientWidth * dpr; kanvas.current.height = el.clientHeight * dpr; } };
    ukur();
    window.addEventListener('resize', ukur);
    b.lalu = performance.now();
    const langkah = (kini: number) => {
      const dt = Math.min(0.04, (kini - b.lalu) / 1000);
      b.lalu = kini;
      const [L, T] = [el.clientWidth, el.clientHeight];
      if (b.sendiri && !b.buka) {
        const t = (kini - b.sendiri) / 1000;
        b.tx = 0.6 + Math.sin(t * 2.5 - 1.2) * 0.42; b.ty = 0.5 - t * 0.05; b.siram = true;
      }
      b.x += (b.tx - b.x) * Math.min(1, dt * 12); b.y += (b.ty - b.y) * Math.min(1, dt * 12);
      const tuang = b.siram && !b.buka;
      b.tuang += ((tuang ? 1 : 0) - b.tuang) * Math.min(1, dt * 9);
      const l = gembor.current?.clientWidth ?? 170;
      if (gembor.current && !b.buka) gembor.current.style.transform = `translate(${b.x * L - l * 0.5}px, ${b.y * T - l * 0.5}px) rotate(${-34 * b.tuang}deg)`;
      /* Ujung corong setelah gembor dimiringkan. */
      const [mx, my] = [b.x * L - l * (0.47 + 0.03 * b.tuang), b.y * T - l * (0.36 - 0.42 * b.tuang)];
      if (tuang && b.tuang > 0.6) {
        for (let i = 0; i < 4; i++) b.tetes.push({ x: mx + (Math.random() - 0.7) * l * 0.16, y: my + Math.random() * 12, vx: -30 - Math.random() * 60, vy: 40 + Math.random() * 90 });
        if (kini - b.air > 380) { b.air = kini; bunyiAir(); }
        if (kini - b.jeda > (b.sendiri ? 78 : 105)) {
          const kolom = TITIK.map((t, i) => ({ t, i })).filter(({ t, i }) => !b.mekar.has(i) && Math.abs((t.x / 100) * L - (mx - 14)) < Math.max(62, L * 0.13)).sort((p, q) => q.t.y - p.t.y)[0];
          if (kolom) { b.jeda = kini; mekarkan(kolom.i); }
        }
      }
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
      c.clearRect(0, 0, L, T);
      c.strokeStyle = '#ffffffd9'; c.lineWidth = 2; c.lineCap = 'round';
      c.beginPath();
      b.tetes = b.tetes.filter((p) => {
        p.vy += 900 * dt; p.x += p.vx * dt; p.y += p.vy * dt;
        c.moveTo(p.x, p.y); c.lineTo(p.x - p.vx * 0.018, p.y - p.vy * 0.018);
        return p.y < T;
      });
      c.stroke();
      if (!b.buka && b.mekar.size >= TITIK.length * CUKUP) {
        b.buka = true; b.siram = false;
        let j = 0;
        TITIK.forEach((_, i) => { if (!b.mekar.has(i)) setTimeout(() => mekarkan(i), 30 * j++); });
        b.lagu = suara.laguBuka();
        mulai();
      }
      b.bingkai = requestAnimationFrame(langkah);
    };
    b.bingkai = requestAnimationFrame(langkah);
    return () => { cancelAnimationFrame(b.bingkai); window.removeEventListener('resize', ukur); };
  }, [fase, mekarkan, mulai]);

  const arah = (e: PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    k.current.tx = Math.max(0.12, Math.min(1.15, (e.clientX - r.left) / r.width + 0.12));
    k.current.ty = Math.max(0.12, Math.min(0.92, (e.clientY - r.top) / r.height - 0.03));
  };
  const lepas = () => { const b = k.current; b.siram = false; if (b.buka && !b.lagu) setTimeout(() => { b.lagu = suara.laguBuka(); }, 0); };
  const sisi = (kanan: boolean) => (
    <div className={`rm-daun-pintu${kanan ? ' rm-kanan' : ''}`} style={{ backgroundImage: `url(${PINTU.src})` }}>
      {TITIK.map((t, i) => (t.x >= 50) === kanan ? (
        <i key={i} data-t={i} style={{ left: `${(kanan ? t.x - 50 : t.x) * 2}%`, top: `${t.y}%`, width: t.u, rotate: `${t.r}deg` }}>
          <img src={DAUN.src} alt="" draggable={false} /><img src={DAUN.src} alt="" draggable={false} /><img src={BUNGA[t.b].src} alt="" draggable={false} />
        </i>
      ) : null)}
    </div>
  );

  return (
    <div ref={kotak} className="tm-pintu rm-pintu" onPointerDown={(e) => { if ((e.target as Element).closest('button') || k.current.sendiri) return; e.currentTarget.setPointerCapture(e.pointerId); k.current.siram = true; arah(e); }} onPointerMove={(e) => { if (k.current.siram && !k.current.sendiri) arah(e); }} onPointerUp={lepas} onPointerCancel={lepas}>
      {sisi(false)}{sisi(true)}
      <div className="tm-sapa rm-papan">
        <p>Kepada Yth.</p>
        <strong className={d.tamu.length > 22 ? 'tm-panjang' : undefined}>{d.tamu}</strong>
        <p>Siram pintunya sampai mawar bermekaran.</p>
        <button className="ad-tombol" type="button" disabled={fase !== 'diam'} onClick={() => { k.current.sendiri = performance.now(); }}>Siramkan untuk saya</button>
      </div>
      <canvas ref={kanvas} className="rm-air" aria-hidden="true" />
      <img ref={gembor} className="rm-gembor" src={GEMBOR.src} alt="" width={GEMBOR.w} height={GEMBOR.h} draggable={false} />
    </div>
  );
}
