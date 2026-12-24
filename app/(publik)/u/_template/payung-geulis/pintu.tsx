'use client';

import { useEffect, useRef, type PointerEvent } from 'react';
import { usePembuka } from '../adat/akar';
import type { DataSampul } from '../popup-jawa/tipe';
import { PAYUNG } from './aset';
import { bunyiRusuk, laguBuka } from './bunyi';
import { PayungMekar } from './mekar';

/* Pembuka: payung terlipat dilihat dari atas. Tamu memutarnya dengan jari; putaran membuatnya mekar.
   Tombol di bawahnya memutar otomatis. Setelah mekar penuh, kanvas ditukar dengan gambar payung di
   panggung pada sudut yang sama (--pg-sudut). */

const TAU = Math.PI * 2;

export default function Pintu({ d }: { d: DataSampul }) {
  const { fase, mulai } = usePembuka();
  const kanvas = useRef<HTMLCanvasElement>(null);
  /* p mekar, s sudut, w laju putar (rad/dtk). */
  const k = useRef({ p: 0, s: 0, w: 0.3, tarik: false, otomatis: false, x: 0, y: 0, t: 0, rusuk: 0 });

  useEffect(() => {
    const el = kanvas.current;
    if (!el || fase !== 'diam') return;
    const payung = PayungMekar.buat(el);
    if (!payung) el.classList.add('pg-tanpa-gl');
    payung?.gambar(PAYUNG.merah.src).catch(() => el.classList.add('pg-tanpa-gl'));
    let bingkai = 0;
    let lalu = performance.now();
    const langkah = (kini: number) => {
      const dt = Math.min(0.05, (kini - lalu) / 1000);
      const b = k.current;
      lalu = kini;
      const arah = b.w < 0 ? -1 : 1;
      if (b.otomatis) {
        b.w += (arah * 10 - b.w) * dt * 2.4;
        b.p = Math.min(1, b.p + dt * (0.42 + b.p * 0.9));
      } else {
        if (!b.tarik) b.w += (arah * 0.3 - b.w) * dt * 0.8;
        /* Kira-kira satu putaran penuh membuka payung; dibiarkan diam, payung menguncup lagi. */
        if (Math.abs(b.w) > 0.9) b.p = Math.min(1, b.p + (Math.abs(b.w) * dt) / 5.2);
        else b.p += (0.05 + 0.045 * Math.sin(kini / 620) - b.p) * dt * 1.6;
        if (b.p > 0.42 && !b.tarik) b.otomatis = true;
      }
      if (!b.tarik) b.s += b.w * dt;
      const rusuk = Math.floor(Math.abs(b.s) / (TAU / 12));
      if (rusuk !== b.rusuk) { b.rusuk = rusuk; if (Math.abs(b.w) > 0.9) bunyiRusuk(rusuk, b.p); }
      payung?.lukis(b.p * b.p * (3 - 2 * b.p), b.s);
      if (b.p >= 1) {
        el.closest<HTMLElement>('.ad-akar')?.style.setProperty('--pg-sudut', `${((b.s * 360) / TAU) % 360}deg`);
        laguBuka();
        mulai();
        return;
      }
      bingkai = requestAnimationFrame(langkah);
    };
    bingkai = requestAnimationFrame(langkah);
    return () => { cancelAnimationFrame(bingkai); payung?.lepas(); };
  }, [fase, mulai]);

  const saatTekan = (e: PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    Object.assign(k.current, { tarik: true, x: e.clientX, y: e.clientY, t: e.timeStamp });
  };
  const saatGeser = (e: PointerEvent<HTMLDivElement>) => {
    const b = k.current;
    const kotak = kanvas.current?.getBoundingClientRect();
    if (!b.tarik || !kotak) return;
    const R = kotak.width / 2;
    const [rx, ry] = [e.clientX - kotak.x - R, e.clientY - kotak.y - R];
    const [dx, dy] = [e.clientX - b.x, e.clientY - b.y];
    const jauh = Math.hypot(dx, dy) / R;
    let putar = (rx * dy - ry * dx) / Math.max(rx * rx + ry * ry, (R * 0.4) ** 2);
    /* Usapan lurus melewati tengah tetap memutar, mengikuti arah usapan. */
    if (Math.abs(putar) < jauh * 0.5) putar = jauh * 0.9 * (putar < 0 || (putar === 0 && dx < 0) ? -1 : 1);
    const dt = Math.max(0.008, (e.timeStamp - b.t) / 1000);
    b.s += putar;
    b.w = b.w * 0.6 + Math.max(-22, Math.min(22, putar / dt)) * 0.4;
    Object.assign(b, { x: e.clientX, y: e.clientY, t: e.timeStamp });
  };
  const saatLepas = () => { k.current.tarik = false; };

  return (
    <div className="pg-pintu" onPointerDown={saatTekan} onPointerMove={saatGeser} onPointerUp={saatLepas} onPointerCancel={saatLepas}>
      <canvas ref={kanvas} className="pg-letak pg-kanvas" aria-hidden="true" />
      <svg className="pg-letak pg-panah" viewBox="0 0 200 200" aria-hidden="true">
        <path d="M100 42a58 58 0 0 1 50 29M100 158a58 58 0 0 1-50-29" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
        <path d="M153 58l-1 15-14-4M47 142l1-15 14 4" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <div className="pg-sapa">
        <p>Kepada Yth.</p>
        <strong className={d.tamu.length > 22 ? 'pg-panjang' : undefined}>{d.tamu}</strong>
        <p>Putar payungnya dengan jari sampai mekar.</p>
        <button className="ad-tombol ad-utama" type="button" onPointerDown={(e) => e.stopPropagation()} onClick={() => { k.current.otomatis = true; }}>Buka payungnya</button>
      </div>
    </div>
  );
}
