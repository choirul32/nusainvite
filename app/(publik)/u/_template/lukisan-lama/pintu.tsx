'use client';
/* eslint-disable @next/next/no-img-element */

import { useCallback, useEffect, useRef, type PointerEvent } from 'react';
import { usePembuka } from '../adat/akar';
import { getar, kurangiGerak } from '../popup-jawa/gerak';
import type { DataSampul } from '../popup-jawa/tipe';
import { KAIN, KAPAS } from './aset';
import { denting, gosok, sapu, suara, tetes } from './bunyi';
import { besar, muatKomposisi, susunLukisan } from './komposisi';
import { Pemulih } from './kusam';
import { Pernis } from './pernis';

/* Pembuka: lukisan kusam dibersihkan tamu dengan kapas. Setelah cukup, sehelai kain menyapu sisanya, cahaya melintas, lalu
   rumpun bunga di tengahnya menyibak (sampul.css). */
/** Milidetik; akhir `cahaya` = saat kanvas memudar, sama dengan --t-sibak di dasar.css. */
const PENUH = { sapu: [120, 1080], cahaya: [860, 1620] };
const SINGKAT = { sapu: [0, 520], cahaya: [360, 760] };
/** Panjang usapan (dalam lebar layar) sampai kain mengambil alih. */
const CUKUP = 6;
const R = 30;
const halus = (t: number) => { const p = Math.max(0, Math.min(1, t)); return p * p * (3 - 2 * p); };
type Mesin = { g: Pernis | null; p: Pemulih | null; siap: Promise<void> | null; w: number; h: number; jari: { x: number; y: number } | null; jauh: number; bunyi: number; kotor: number; ajak: number; bingkai: number; usai: boolean; lagu: boolean };

export default function Pintu({ d }: { d: DataSampul }) {
  const { fase, singkat, mulai } = usePembuka();
  const kotak = useRef<HTMLDivElement>(null);
  const kapas = useRef<HTMLSpanElement>(null);
  const kain = useRef<HTMLImageElement>(null);
  const q = useRef<Mesin>({ g: null, p: null, siap: null, w: 0, h: 0, jari: null, jauh: 0, bunyi: 0, kotor: 0, ajak: 0, bingkai: 0, usai: false, lagu: false });

  const letakKapas = (x: number, y: number, a = 0) => { if (kapas.current) kapas.current.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) rotate(${a.toFixed(1)}deg)`; };
  const usap = useCallback((x0: number, y0: number, x1: number, y1: number, r = R) => {
    const m = q.current;
    const j = Math.hypot(x1 - x0, y1 - y0);
    if (m.p) m.p.garis(x0, y0, x1, y1, r);
    else { const n = Math.max(1, Math.ceil(j / 9)); for (let i = 1; i <= n; i++) m.g?.usap(x0 + ((x1 - x0) * i) / n, y0 + ((y1 - y0) * i) / n, r); }
  }, []);

  /** Menunggu: kapasnya mengusap sedikit sebagai contoh, lalu diam sampai disentuh. */
  const hidup = useCallback(() => {
    const m = q.current;
    if (m.bingkai || m.usai) return;
    let lalu = performance.now();
    const satu = (t: number) => {
      m.bingkai = 0;
      if (m.usai || (!m.g && !m.p)) return;
      const dt = Math.min(0.05, (t - lalu) / 1000); lalu = t;
      let lanjut = Boolean(m.jari) || (m.g?.basahSisa ?? 0) > 0;
      if (!m.jari && m.jauh === 0 && m.ajak < 1 && !kurangiGerak()) {
        const f = (p: number): [number, number] => [m.w * (0.24 + 0.5 * p), m.h * (0.27 - 0.1 * Math.sin(p * 8.6))];
        const [a, b] = [f(m.ajak), f(m.ajak = Math.min(1, m.ajak + dt / 2.1))];
        usap(a[0], a[1], b[0], b[1], R * 0.82); letakKapas(b[0], b[1], Math.sin(m.ajak * 12) * 8); lanjut = true;
      }
      m.g?.gambar();
      if (lanjut && !document.hidden) m.bingkai = requestAnimationFrame(satu);
    };
    m.bingkai = requestAnimationFrame(satu);
  }, [usap]);

  useEffect(() => {
    const [el, m] = [kotak.current, q.current];
    if (!el) return;
    let ada = true;
    let gambar: HTMLImageElement[] | null = null;
    Object.assign(m, { usai: false, jari: null, jauh: 0, ajak: 0, kotor: 0, lagu: false, w: 0 });
    const pasang = () => {
      const [w, h] = [el.clientWidth, el.clientHeight];
      if (!gambar || m.usai || !w || (w === m.w && Math.abs(h - m.h) < 90)) return;
      m.w = w; m.h = h; m.jauh = 0; m.ajak = 0;
      const wadah = el.querySelector('.ll-kanvas'); const akar = el.closest<HTMLElement>('.ad-akar');
      const tinggiLatar = akar?.querySelector<HTMLElement>('.tm-latar')?.offsetHeight ?? h;
      akar?.style.setProperty('--besar', besar(h, tinggiLatar).toFixed(4));
      const rapatan = Math.min(1.5, window.devicePixelRatio || 1);
      const lukisan = susunLukisan(gambar, w, h, tinggiLatar, rapatan);
      if (!m.g && !m.p) { try { m.g = new Pernis(); wadah?.append(m.g.el); } catch { m.g = null; } }
      if (m.g) m.g.siapkan(w, h, rapatan, lukisan);
      else if (wadah) { const kotor = document.createElement('canvas'); wadah.replaceChildren(lukisan, kotor); m.p = new Pemulih(kotor, lukisan, w, h, 3); }
      letakKapas(w * 0.24, h * 0.27);
      m.g?.gambar(); el.setAttribute('data-siap', ''); hidup();
    };
    m.siap = muatKomposisi().then((x) => { if (ada) { gambar = x; pasang(); } }).catch(() => {});
    const ro = new ResizeObserver(pasang); ro.observe(el);
    const tampak = () => { if (!document.hidden) hidup(); };
    document.addEventListener('visibilitychange', tampak);
    return () => { ada = false; ro.disconnect(); document.removeEventListener('visibilitychange', tampak); cancelAnimationFrame(m.bingkai); m.bingkai = 0; m.g?.lepas(); m.g = null; m.p = null; };
  }, [hidup]);

  const jalan = useCallback(() => {
    const m = q.current;
    if (m.usai) return;
    m.usai = true; m.jari = null;
    getar([14, 40, 20]);
    m.lagu = suara.laguBuka();
    mulai();
  }, [mulai]);

  useEffect(() => {
    if (fase !== 'main') return;
    const m = q.current;
    const { w, h } = m;
    if (!m.g && !m.p) return;
    const [s, c] = singkat ? [SINGKAT.sapu, SINGKAT.cahaya] : [PENUH.sapu, PENUH.cahaya];
    const jauh = h + w * 0.32 + 60;
    const t0 = performance.now();
    let [lx, ly, bunyi] = [w / 2, -80, 0];
    const satu = (kini: number) => {
      const t = Math.max(0, kini - t0);
      const p = halus((t - s[0]) / (s[1] - s[0]));
      const muka = p * jauh;
      /* Kain berayun kiri-kanan di garis depan sapuan. */
      const x = w * (0.5 + 0.46 * Math.sin(p * 13)); const y = muka - x * 0.32;
      if (kain.current) kain.current.style.transform = `translate3d(${(x - 110).toFixed(1)}px,${(y - 100).toFixed(1)}px,0) rotate(${(Math.cos(p * 13) * 20).toFixed(1)}deg)`;
      if (p * 5 > bunyi) { bunyi++; sapu(); getar(6); }
      if (m.p) { if (t < s[1]) m.p.garis(lx, ly, x, y, 120, 0.9); else m.p.bersih(); }
      else m.g?.gambar(p >= 1 ? jauh * 2 : muka, halus((t - c[0]) / (c[1] - c[0])) || 0.0001);
      [lx, ly] = [x, y];
      m.bingkai = t < c[1] + 420 ? requestAnimationFrame(satu) : 0;
    };
    cancelAnimationFrame(m.bingkai);
    m.bingkai = requestAnimationFrame(satu);
    const jam = [setTimeout(() => denting(2), c[0] + 100), setTimeout(tetes, c[1] + 500)];
    return () => { jam.forEach(clearTimeout); cancelAnimationFrame(m.bingkai); m.bingkai = 0; };
  }, [fase, singkat]);

  const letak = (e: PointerEvent<HTMLDivElement>) => { const r = e.currentTarget.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
  const tekan = (e: PointerEvent<HTMLDivElement>) => {
    const m = q.current;
    if (fase !== 'diam' || m.usai || (!m.g && !m.p) || (e.target as Element).closest('button, .ll-sapa')) return;
    const p = letak(e);
    m.jari = p; m.jauh += 1; e.currentTarget.setPointerCapture(e.pointerId); e.currentTarget.setAttribute('data-usap', '');
    usap(p.x, p.y, p.x + 1, p.y); letakKapas(p.x, p.y); gosok(); hidup();
  };
  const geser = (e: PointerEvent<HTMLDivElement>) => {
    const m = q.current;
    if (!m.jari || m.usai) return;
    const p = letak(e); const j = Math.hypot(p.x - m.jari.x, p.y - m.jari.y);
    usap(m.jari.x, m.jari.y, p.x, p.y); letakKapas(p.x, p.y, Math.max(-16, Math.min(16, (p.x - m.jari.x) * 0.9)));
    m.jari = p; m.jauh += j; m.bunyi += j; m.kotor = Math.min(1, m.kotor + j / (m.w * 3.4));
    kapas.current?.style.setProperty('--kotor', m.kotor.toFixed(2));
    if (m.bunyi > 46) { m.bunyi = 0; gosok(Math.floor(p.x / 60)); getar(4); }
    hidup();
    if (m.jauh > Math.min(m.w, 620) * CUKUP) jalan();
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
    <div ref={kotak} className="tm-pintu ll-pintu" onPointerDown={tekan} onPointerMove={geser} onPointerUp={lepas} onPointerCancel={lepas}>
      <div className="ll-kanvas" aria-hidden="true" />
      <img ref={kain} className="ll-kain" src={KAIN.src} alt="" width={KAIN.w} height={KAIN.h} draggable={false} />
      <span ref={kapas} className="ll-kapas" aria-hidden="true"><img src={KAPAS.src} alt="" width={KAPAS.w} height={KAPAS.h} draggable={false} /><i /></span>
      <div className="ll-label ll-sapa">
        <div className="tm-sapa">
          <p>Kepada Yth.</p>
          <strong className={d.tamu.length > 22 ? 'tm-panjang' : undefined}>{d.tamu}</strong>
          <p>Lukisan ini lama tertutup debu. Usap dengan kapas sampai bunganya terlihat.</p>
          <button className="ad-tombol ad-utama" type="button" disabled={fase !== 'diam'} onClick={sendiri}>Bersihkan lukisannya</button>
        </div>
      </div>
    </div>
  );
}
