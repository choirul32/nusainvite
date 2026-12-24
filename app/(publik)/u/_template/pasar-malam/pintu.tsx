'use client';
/* eslint-disable @next/next/no-img-element */

import { useCallback, useEffect, useRef, type CSSProperties, type PointerEvent } from 'react';
import { usePembuka } from '../adat/akar';
import { getar, kurangiGerak } from '../popup-jawa/gerak';
import type { DataSampul } from '../popup-jawa/tipe';
import { GARDU, GERBANG, TUAS } from './aset';
import { dengung, klik, suara } from './bunyi';
import { kawat, Lampu, type Bohlam } from './lampu';

/* Pembuka: tuas gardu ditarik turun, lampu menyala dari kaki gerbang ke langit, lalu tamu berjalan masuk. */
const CUKUP = 0.8;

/** Letak lampu di gambar gerbang (pecahan kotaknya), lalu kawat dari puncaknya ke tepi layar. */
function lampuGerbang(r: { x: number; y: number; w: number; h: number }, l: number): Bohlam[] {
  const u = Math.max(4, r.w / 82);
  const isi: Bohlam[] = [];
  for (const x of [0.105, 0.195, 0.8, 0.892]) for (let i = 0; i < 26; i++) isi.push({ x: r.x + r.w * x, y: r.y + r.h * (0.9 - i * 0.019), u, w: i % 2 ? 0 : 4, t: 60 + i * 26 });
  for (const [rx, ry, w, t] of [[0.425, 0.215, 0, 700], [0.37, 0.185, 1, 800], [0.31, 0.15, 2, 900]]) {
    const n = Math.round((r.w * rx * 3.4) / (u * 3));
    for (let i = 0; i <= n; i++) { const a = Math.PI * (i / n); isi.push({ x: r.x + r.w * 0.5 - Math.cos(a) * r.w * rx, y: r.y + r.h * (0.292 - Math.sin(a) * ry), u, w: i % 2 ? w : 4, t: t + Math.sin(a) * 420 }); }
  }
  const p = [r.x + r.w * 0.5, r.y + r.h * 0.05];
  for (let i = 0; i < 5; i++) for (const s of [-1, 1]) isi.push(...kawat(p[0] + s * r.w * 0.3, p[1] + r.h * 0.05, s < 0 ? -12 : l + 12, p[1] - r.h * 0.05 + i * r.h * 0.11, r.h * 0.025, u * 3.6, u * (1 - i * 0.07), 1250 + i * 130, 620));
  return isi;
}

export default function Pintu({ d }: { d: DataSampul }) {
  const { fase, mulai } = usePembuka();
  const kotak = useRef<HTMLDivElement>(null);
  const kanvas = useRef<HTMLCanvasElement>(null);
  const gerbang = useRef<HTMLDivElement>(null);
  const gardu = useRef<HTMLDivElement>(null);
  const lampu = useRef<Lampu | null>(null);
  const k = useRef({ y: null as number | null, tarik: 0, usai: false, lagu: false, jam: undefined as ReturnType<typeof setTimeout> | undefined });

  useEffect(() => {
    const [el, g, b] = [kanvas.current, gerbang.current, k.current];
    if (!el || !g) return;
    const m = new Lampu(el, (l) => lampuGerbang({ x: g.offsetLeft - g.offsetWidth / 2, y: g.offsetTop, w: g.offsetWidth, h: g.offsetHeight }, l));
    lampu.current = m;
    return () => { m.lepas(); lampu.current = null; clearTimeout(b.jam); };
  }, []);

  const pasang = (t: number, halus: boolean) => {
    k.current.tarik = t;
    gardu.current?.style.setProperty('--tarik', String(t));
    gardu.current?.classList.toggle('pm-halus', halus);
  };
  const sambung = useCallback(() => {
    const b = k.current;
    if (b.usai) return;
    b.usai = true; b.y = null;
    gardu.current?.style.setProperty('--tarik', '1');
    gardu.current?.classList.add('pm-halus', 'pm-tersambung');
    klik(); getar([18, 40, 30]);
    lampu.current?.nyalakan();
    dengung();
    b.lagu = suara.laguBuka();
    mulai();
  }, [mulai]);

  const tekan = (e: PointerEvent<HTMLDivElement>) => {
    if (fase !== 'diam' || (e.target as Element).closest('button')) return;
    k.current.y = e.clientY;
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const geser = (e: PointerEvent<HTMLDivElement>) => {
    const b = k.current;
    if (b.y === null || b.usai) return;
    const t = Math.min(1, Math.max(0, (e.clientY - b.y) / ((gardu.current?.offsetHeight ?? 300) * 0.5)));
    if (Math.floor(t * 9) !== Math.floor(b.tarik * 9)) { suara.langkah(Math.floor(t * 9)); getar(5); }
    pasang(t, false);
    if (t >= CUKUP) sambung();
  };
  const lepas = () => {
    const b = k.current;
    b.y = null;
    if (!b.usai) pasang(0, true);
    /* Peramban baru mengizinkan suara setelah jari diangkat. */
    else if (!b.lagu) setTimeout(() => { b.lagu = suara.laguBuka(); }, 0);
  };
  const sendiri = () => {
    if (kurangiGerak()) { mulai(); return; }
    pasang(1, true);
    k.current.jam = setTimeout(sambung, 420);
  };

  /* Nama panjang dibagi dua baris supaya tetap terbaca di papan gerbang. */
  const papan = d.nama1.length + d.nama2.length > 13 ? [`${d.nama1} &`, d.nama2] : [`${d.nama1} & ${d.nama2}`];
  return (
    <div ref={kotak} className="tm-pintu pm-pintu" onPointerDown={tekan} onPointerMove={geser} onPointerUp={lepas} onPointerCancel={lepas}>
      <i className="pm-gulita" aria-hidden="true" />
      <div className="pm-maju">
        <div ref={gerbang} className="pm-gerbang" aria-hidden="true">
          <img src={GERBANG.src} alt="" width={GERBANG.w} height={GERBANG.h} draggable={false} />
          <img className="pm-terang" src={GERBANG.src} alt="" width={GERBANG.w} height={GERBANG.h} draggable={false} />
          <b style={{ '--n': Math.max(...papan.map((x) => x.length)) } as CSSProperties}>{papan.map((x) => <span key={x}>{x}</span>)}</b>
        </div>
        <canvas ref={kanvas} className="pm-kanvas" aria-hidden="true" />
      </div>
      <div className="tm-sapa pm-sapa">
        <p>Kepada Yth.</p>
        <strong className={d.tamu.length > 22 ? 'tm-panjang' : undefined}>{d.tamu}</strong>
        <p>Tarik tuasnya ke bawah. Pasar malam kami menyala untuk Anda.</p>
        <button className="ad-tombol" type="button" disabled={fase !== 'diam'} onClick={sendiri}>Nyalakan lampunya</button>
      </div>
      <div ref={gardu} className="pm-gardu" aria-hidden="true">
        <img src={GARDU.src} alt="" width={GARDU.w} height={GARDU.h} draggable={false} />
        <i className="pm-bohlam" /><i className="pm-bohlam" />
        <i className="pm-batang" /><img className="pm-bola" src={TUAS.src} alt="" draggable={false} />
        <svg viewBox="0 0 24 60"><path d="M12 4v44M4 40l8 10 8-10" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" /></svg>
      </div>
    </div>
  );
}
