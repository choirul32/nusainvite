'use client';
/* eslint-disable @next/next/no-img-element */

import { useCallback, useEffect, useRef, type CSSProperties, type PointerEvent } from 'react';
import { usePembuka } from '../adat/akar';
import { getar, kurangiGerak } from '../popup-jawa/gerak';
import type { DataSampul } from '../popup-jawa/tipe';
import { MUR, PAPAN, RING, RUMPUN } from './aset';
import { denting, kayu, kertas, suara, ulir } from './bunyi';

/* Pembuka: alat pengepres bunga. Tamu memutar salah satu mur sayap; tekanannya lepas, papan terangkat, lalu karton,
   kertas isap, dan kertas kaca tersibak satu per satu sampai lembar sampul. Jadwal lapisannya ada di sampul.css. */
/** Letak mur di papan: [kiri %, atas %]. */
const LETAK: [number, number][] = [[14, 4.4], [86, 4.4], [14, 59.6], [86, 59.6]];
/** Putaran (radian) sampai tekanannya lepas. */
const CUKUP = 4.4;
type Jari = { i: number; x: number; y: number; cx: number; cy: number; a: number };

export default function Pintu({ d }: { d: DataSampul }) {
  const { fase, singkat, mulai } = usePembuka();
  const kotak = useRef<HTMLDivElement>(null);
  const q = useRef({ jari: null as Jari | null, s: [0, 0, 0, 0], total: 0, gigi: 0, usai: false, lagu: false, jam: [] as ReturnType<typeof setTimeout>[], bingkai: 0 });

  const terap = useCallback(() => {
    const [el, m] = [kotak.current, q.current];
    el?.querySelectorAll<HTMLElement>('.hb-mur').forEach((x, i) => x.style.setProperty('--s', `${m.s[i].toFixed(3)}rad`));
    el?.style.setProperty('--longgar', Math.min(1, m.total / CUKUP).toFixed(3));
  }, []);
  useEffect(() => {
    const m = q.current;
    m.jari = null; m.s = [0, 0, 0, 0]; m.total = 0; m.gigi = 0; m.usai = false; m.lagu = false;
    return () => { m.jam.forEach(clearTimeout); m.jam = []; cancelAnimationFrame(m.bingkai); };
  }, []);

  const lepaskan = useCallback(() => {
    const m = q.current;
    if (m.usai) return;
    m.usai = true; m.jari = null; m.total = CUKUP; terap();
    getar([14, 40, 22]);
    m.lagu = suara.laguBuka();
    mulai();
  }, [mulai, terap]);

  useEffect(() => {
    if (fase !== 'main') return;
    const m = q.current;
    const jadwal: [number, () => void][] = singkat ? [[60, kayu], [420, () => kertas()]] : [[380, kayu], [820, () => kertas()], [1240, () => kertas()], [1720, () => kertas()], [3300, () => denting(1)]];
    m.jam = jadwal.map(([t, f]) => setTimeout(() => { f(); getar(8); }, t));
    return () => { m.jam.forEach(clearTimeout); m.jam = []; };
  }, [fase, singkat]);

  const tekan = (e: PointerEvent<HTMLDivElement>) => {
    const m = q.current;
    if (fase !== 'diam' || m.usai || (e.target as Element).closest('button, .hb-sapa')) return;
    /* Mur terdekat yang diputar, jadi jari tidak harus tepat di atasnya. */
    let dekat: Jari | null = null; let jarak = 1e9;
    kotak.current?.querySelectorAll<HTMLElement>('.hb-baut').forEach((x, i) => {
      const r = x.getBoundingClientRect(); const [cx, cy] = [r.left + r.width / 2, r.top + r.height / 2]; const j = Math.hypot(e.clientX - cx, e.clientY - cy);
      if (j < jarak) { jarak = j; dekat = { i, x: e.clientX, y: e.clientY, cx, cy, a: Math.atan2(e.clientY - cy, e.clientX - cx) }; }
    });
    m.jari = dekat;
    e.currentTarget.setPointerCapture(e.pointerId);
    kotak.current?.setAttribute('data-putar', '');
  };
  const geser = (e: PointerEvent<HTMLDivElement>) => {
    const m = q.current; const j = m.jari;
    if (!j || m.usai) return;
    const [dx, dy] = [e.clientX - j.x, e.clientY - j.y];
    const jauh = Math.hypot(e.clientX - j.cx, e.clientY - j.cy);
    const a = Math.atan2(e.clientY - j.cy, e.clientX - j.cx);
    let da = a - j.a;
    if (da > Math.PI) da -= Math.PI * 2; if (da < -Math.PI) da += Math.PI * 2;
    /* Dekat mur: ikuti putaran jari. Jauh atau tepat di tengahnya: usapan lurus ikut memutar. */
    const lurus = (Math.abs(dx) > Math.abs(dy) ? dx : dy) * 0.017;
    const putar = jauh > 22 && jauh < 170 && Math.abs(da) > Math.abs(lurus) * 0.5 ? da : lurus;
    j.x = e.clientX; j.y = e.clientY; j.a = a;
    m.s[j.i] += putar; m.total += Math.abs(putar);
    const gigi = Math.floor(m.total / 0.42);
    if (gigi !== m.gigi) { m.gigi = gigi; ulir(gigi); getar(5); }
    terap();
    if (m.total >= CUKUP) lepaskan();
  };
  const lepas = () => {
    const m = q.current;
    m.jari = null;
    /* Peramban baru mengizinkan suara setelah jari diangkat. */
    if (m.usai && !m.lagu) setTimeout(() => { m.lagu = suara.laguBuka(); }, 0);
  };
  const sendiri = () => {
    if (kurangiGerak()) { mulai(); return; }
    const m = q.current;
    const t0 = performance.now(); const awal = m.total;
    kotak.current?.setAttribute('data-putar', '');
    const satu = (t: number) => {
      const p = Math.min(1, Math.max(0, (t - t0) / 620)); const e = p * p * (3 - 2 * p); const total = awal + (CUKUP - awal) * e; const d = total - m.total;
      m.total = total; m.s = m.s.map((x) => x - d);
      const gigi = Math.floor(total / 0.42); if (gigi !== m.gigi) { m.gigi = gigi; ulir(gigi); }
      terap();
      if (p < 1) m.bingkai = requestAnimationFrame(satu); else lepaskan();
    };
    m.bingkai = requestAnimationFrame(satu);
  };

  return (
    <div ref={kotak} className="tm-pintu hb-pintu" onPointerDown={tekan} onPointerMove={geser} onPointerUp={lepas} onPointerCancel={lepas}>
      <i className="hb-lapis hb-kaca" aria-hidden="true" />
      <i className="hb-lapis hb-isap" aria-hidden="true" />
      <div className="hb-tekan">
        <div className="hb-intip" aria-hidden="true">{[1, 0, 2, 3].map((i, k) => <img key={k} src={RUMPUN[i].src} alt="" width={RUMPUN[i].w} height={RUMPUN[i].h} draggable={false} />)}</div>
        <i className="hb-karton" aria-hidden="true" /><i className="hb-karton hb-karton-dua" aria-hidden="true" />
        <div className="hb-papan" aria-hidden="true">
          <img src={PAPAN.src} alt="" width={PAPAN.w} height={PAPAN.h} fetchPriority="high" draggable={false} />
          {LETAK.map(([x, y], i) => <span key={i} className="hb-baut" style={{ left: `${x}%`, top: `${y}%`, '--i': i } as CSSProperties}><img src={RING.src} alt="" width={RING.w} height={RING.h} draggable={false} /><b className="hb-mur"><img src={MUR.src} alt="" width={MUR.w} height={MUR.h} draggable={false} /></b></span>)}
          <svg className="hb-ajak" viewBox="0 0 90 70" aria-hidden="true"><path d="M12 14C34 6 66 18 72 48" fill="none" stroke="currentColor" strokeWidth="6" strokeLinecap="round" /><path d="M57 40l16 14 9-20" fill="none" stroke="currentColor" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" /></svg>
        </div>
      </div>
      <div className="hb-kartu hb-sapa">
        <div className="tm-sapa">
          <p>Kepada Yth.</p>
          <strong className={d.tamu.length > 22 ? 'tm-panjang' : undefined}>{d.tamu}</strong>
          <p>Putar salah satu mur sampai longgar. Bunga kami sudah menunggu di dalamnya.</p>
          <button className="ad-tombol ad-utama" type="button" disabled={fase !== 'diam'} onClick={sendiri}>Buka pengepresnya</button>
        </div>
      </div>
    </div>
  );
}
