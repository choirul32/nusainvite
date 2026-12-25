'use client';
/* eslint-disable @next/next/no-img-element */

import { useCallback, useEffect, useRef, type PointerEvent } from 'react';
import { usePembuka } from '../adat/akar';
import { getar, kurangiGerak } from '../popup-jawa/gerak';
import type { DataSampul } from '../popup-jawa/tipe';
import { PAHAT, SERPIH } from './aset';
import { acak, gebyok } from './bentuk';
import { denting, derit, ketuk, serut, suara } from './bunyi';
import type { Cetak, Ukiran } from './mesin';
import { Papan } from './papan';
import { antrekan, siapkan } from './percetakan';
import { Serpih } from './serpih';
import { Topeng } from './topeng';

/* Pembuka: papan jati bergaris pensil. Tamu memahatnya dengan jari, lalu ukirannya tumbuh sendiri sampai penuh,
   digosok dan disepuh, dan papannya ternyata sepasang pintu. Jadwal CSS-nya di sampul.css; ubah keduanya. */
const CUKUP = 0.2;
const PENUH = { tumbuh: 1500, gosok: 1150, jadi: 2250 };
const SINGKAT = { tumbuh: 620, gosok: 380, jadi: 900 };
const naik = (t: number) => { const p = Math.max(0, Math.min(1, t)); return p * p * (3 - 2 * p); };

export default function Pintu({ d }: { d: DataSampul }) {
  const { fase, singkat, mulai } = usePembuka();
  const kotak = useRef<HTMLDivElement>(null);
  const papan = useRef<HTMLCanvasElement>(null);
  const beling = useRef<HTMLCanvasElement>(null);
  const pahat = useRef<HTMLImageElement>(null);
  const q = useRef({ u: null as Ukiran | null, t: null as Topeng | null, s: null as Serpih | null, titik: 1, w: 0, h: 0, jari: null as { x: number; y: number } | null, akhir: { x: 0, y: 0 }, jauh: 0, usai: false, lagu: false, bingkai: 0, siap: Promise.resolve() as Promise<void> });

  const cetak = useCallback((o: Cetak) => { const m = q.current; if (m.u && papan.current) m.u.cetak(papan.current, m.titik, o); }, []);
  const minta = useCallback(() => {
    const m = q.current;
    if (!m.bingkai) m.bingkai = requestAnimationFrame(() => { m.bingkai = 0; if (m.t) m.u?.topeng(m.t.el); cetak({ jadi: 0, langkah: 7 }); });
  }, [cetak]);

  useEffect(() => {
    const [el, m, b] = [kotak.current, q.current, beling.current];
    if (!el || !b) return;
    let hidup = true;
    m.s = new Serpih(b, SERPIH.map((x) => x.src));
    const buat = async () => {
      const [w, h] = [el.clientWidth, el.clientHeight];
      if (m.usai || !w || (Math.abs(w - m.w) < 2 && Math.abs(h - m.h) < 90)) return;
      m.w = w; m.h = h; m.titik = Math.min(1.3, window.devicePixelRatio || 1, Math.sqrt(1_100_000 / (w * h)));
      const u = await siapkan((bh, t) => gebyok(bh, w, h, t), m.titik, 't-gebyok', 'c-gebyok').catch(() => null);
      if (!u) return;
      if (!hidup || m.w !== w || m.h !== h) { u.lepas(); return; }
      m.u?.lepas(); m.u = u; m.t = new Topeng(w, h);
      /* Sedikit yang sudah dipahat, supaya jelas apa yang bisa dilakukan. */
      const r = acak(5);
      for (let i = 0; i < 26; i++) { const p = i / 25; m.t.pahat(w * (0.1 + p * 0.36), h * (0.05 + p * 0.2 + Math.sin(p * 5) * 0.02), 25 + r() * 15); }
      m.akhir = { x: w * 0.46, y: h * 0.25 };
      if (pahat.current) pahat.current.style.transform = `translate3d(${w * 0.47}px,${h * 0.255}px,0) rotate(24deg)`;
      m.u.topeng(m.t.el); cetak({ jadi: 0 });
      el.setAttribute('data-siap', '');
    };
    m.siap = buat();
    const ro = new ResizeObserver(() => { m.siap = buat(); });
    ro.observe(el);
    return () => { hidup = false; ro.disconnect(); cancelAnimationFrame(m.bingkai); m.bingkai = 0; m.u?.lepas(); m.u = null; m.w = 0; m.s?.lepas(); };
  }, [cetak]);

  const jalan = useCallback(() => {
    const m = q.current;
    if (m.usai) return;
    m.usai = true; m.jari = null;
    kotak.current?.setAttribute('data-usai', '');
    getar([14, 40, 20]);
    m.lagu = suara.laguBuka();
    mulai();
  }, [mulai]);

  /* Sesudah gestur: ukiran merambat dari pahatan terakhir, digosok sambil cahayanya bergeser, lalu pintunya terbelah. */
  useEffect(() => {
    if (fase !== 'main') return;
    const m = q.current;
    const w = singkat ? SINGKAT : PENUH;
    const r = acak(9);
    const [L, T] = [m.w || 1, m.h || 1];
    const jauh = Math.hypot(L, T);
    const titik = Array.from({ length: 340 }, (_, i) => { const x = r() * L; const y = r() * T; return { x, y, kapan: (Math.hypot(x - m.akhir.x, y - m.akhir.y) / jauh) * 0.78 + r() * 0.22, i }; }).sort((a, b) => a.kapan - b.kapan);
    let ke = 0;
    let bunyi = 0;
    const t0 = performance.now();
    const belah = () => {
      const [k, dua] = [papan.current, kotak.current?.querySelectorAll<HTMLCanvasElement>('.uj-belah canvas')];
      if (!k || !dua) return;
      cetak({ cahaya: [0.5, -0.6] });
      const l = Math.round(k.width / 2);
      dua.forEach((s, i) => { s.width = i ? k.width - l : l; s.height = k.height; s.getContext('2d')?.drawImage(k, i ? -l : 0, 0); });
      kotak.current?.setAttribute('data-belah', ''); derit(); getar(16);
    };
    const satu = (kini: number) => {
      const t = Math.max(0, kini - t0);
      const p = t / w.tumbuh;
      while (ke < titik.length && titik[ke].kapan < p) {
        const s = titik[ke++];
        m.t?.pahat(s.x, s.y, 44 + r() * 34);
        if (s.i % 9 === 0) m.s?.ledak(s.x, s.y, r() - 0.5, -0.6, 2);
      }
      if (t - bunyi > 130 && p < 1) { bunyi = t; ketuk(ke); }
      if (p >= 1) m.t?.penuh();
      if (m.t) m.u?.topeng(m.t.el);
      const g = naik((t - w.gosok) / (w.jadi - w.gosok));
      cetak({ jadi: g, langkah: 7, cahaya: [-0.62 + 1.12 * g, -0.5 - 0.1 * g] });
      if (t < w.jadi) { m.bingkai = requestAnimationFrame(satu); return; }
      m.bingkai = 0; denting(); antrekan(belah);
    };
    cancelAnimationFrame(m.bingkai);
    m.bingkai = requestAnimationFrame(satu);
    return () => { cancelAnimationFrame(m.bingkai); m.bingkai = 0; };
  }, [fase, singkat, cetak]);

  const letak = (e: PointerEvent<HTMLDivElement>) => { const r = e.currentTarget.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
  const tekan = (e: PointerEvent<HTMLDivElement>) => {
    const m = q.current;
    if (fase !== 'diam' || m.usai || !m.t || (e.target as Element).closest('button')) return;
    m.jari = letak(e);
    e.currentTarget.setPointerCapture(e.pointerId);
    kotak.current?.setAttribute('data-pahat', '');
    m.t.pahat(m.jari.x, m.jari.y, 34); minta(); ketuk();
  };
  const geser = (e: PointerEvent<HTMLDivElement>) => {
    const m = q.current;
    if (!m.jari || m.usai || !m.t) return;
    const p = letak(e);
    const [dx, dy] = [p.x - m.jari.x, p.y - m.jari.y];
    const j = Math.hypot(dx, dy);
    if (j < 3) return;
    const n = Math.max(1, Math.ceil(j / 13));
    for (let i = 1; i <= n; i++) m.t.pahat(m.jari.x + (dx * i) / n, m.jari.y + (dy * i) / n, 33 + ((i * 7) % 9), Math.atan2(dy, dx), 1.25);
    m.jauh += j;
    if (m.jauh > 34) { m.jauh = 0; m.s?.ledak(p.x, p.y, dx, dy, 3); serut(Math.floor(p.x / 40)); getar(4); }
    if (pahat.current) pahat.current.style.transform = `translate3d(${p.x}px,${p.y}px,0) rotate(${(26 + Math.max(-16, Math.min(16, dx))).toFixed(0)}deg)`;
    m.jari = p; m.akhir = p;
    minta();
    if (m.t.luas >= CUKUP) jalan();
  };
  const lepas = () => {
    const m = q.current;
    m.jari = null;
    /* Peramban baru mengizinkan suara setelah jari diangkat. */
    if (m.usai && !m.lagu) setTimeout(() => { m.lagu = suara.laguBuka(); }, 0);
  };
  const sendiri = () => {
    if (kurangiGerak()) { mulai(); return; }
    void Promise.race([q.current.siap, new Promise((r) => setTimeout(r, 2500))]).then(jalan);
  };

  return (
    <div ref={kotak} className="tm-pintu uj-pintu" onPointerDown={tekan} onPointerMove={geser} onPointerUp={lepas} onPointerCancel={lepas}>
      <div className="uj-ruang-pintu" aria-hidden="true">
        <canvas ref={papan} className="uj-utuh" />
        <div className="uj-belah"><canvas /></div><div className="uj-belah"><canvas /></div>
        <canvas ref={beling} className="uj-beling" />
        <img ref={pahat} className="uj-pahat" src={PAHAT.src} alt="" width={PAHAT.w} height={PAHAT.h} draggable={false} />
      </div>
      <Papan o={{ pita: 'patran', l: 16, benih: 4 }} kelas="uj-sapa">
        <div className="tm-sapa">
          <p>Kepada Yth.</p>
          <strong className={d.tamu.length > 22 ? 'tm-panjang' : undefined}>{d.tamu}</strong>
          <p>Usap papannya untuk memahat. Ada pintu yang menunggu di balik kayu ini.</p>
          <button className="ad-tombol ad-utama" type="button" disabled={fase !== 'diam'} onClick={sendiri}>Pahat pintunya</button>
        </div>
      </Papan>
    </div>
  );
}
