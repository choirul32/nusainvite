'use client';

import { useCallback, useEffect, useRef, type PointerEvent } from 'react';
import { usePembuka } from '../adat/akar';
import { getar, kurangiGerak } from '../popup-jawa/gerak';
import type { DataSampul } from '../popup-jawa/tipe';
import { lepas as bunyiLepas, sobek, suara } from './bunyi';
import { Kupas, type Lembar } from './kupas';
import { LAPIS, lukisDinding, siapkanDinding, type Dinding } from './lapis';

/* Pembuka: tamu menarik sudut kertas dinding. Setelah lapis pertama lepas, dua lapis di bawahnya ikut terkelupas
   sendiri dan kalian terlihat. Sisa sobekannya tetap menempel sebagai bingkai (lapis.ts). */
const AWAL = 74;
const CUKUP = 0.46;
/** Milidetik sejak gestur berhasil: mulai dan lama tiap lapis, serta kapan pembuka menghilang (sama dengan sampul.css). */
const PENUH = { mulai: [0, 620, 1300], lama: [760, 1050, 1050], jatuh: 720 };
const SINGKAT = { mulai: [0, 260, 540], lama: [520, 620, 620], jatuh: 520 };
const ARAH: [number, number][] = [[0.6, 0.8], [-0.9, 0.436], [0.5, -0.866]];
const satuan = (x: number, y: number): [number, number] => { const p = Math.hypot(x, y) || 1; return [x / p, y / p]; };
const halus = (t: number) => { const p = Math.max(0, Math.min(1, t)); return p * p * (3 - 2 * p); };

/** Ujung-ujung lembar sepanjang arah kupas. */
function rentang(d: Dinding, i: number, u: [number, number]): [number, number] {
  const m = d.medan[i];
  let [a, b] = [Infinity, -Infinity];
  for (let y = 0; y < m.h; y += 6) for (let x = 0; x < m.w; x += 6) if (m.jarak[y * m.w + x] < 0) { const s = x * u[0] + y * u[1]; if (s < a) a = s; if (s > b) b = s; }
  return [a, b];
}

export default function Pintu({ d }: { d: DataSampul }) {
  const { fase, singkat, mulai } = usePembuka();
  const kotak = useRef<HTMLDivElement>(null);
  const dasar = useRef<HTMLCanvasElement>(null);
  const q = useRef({ d: null as Dinding | null, g: null as Kupas | null, w: 0, h: 0, u: ARAH[0], maju: AWAL, jari: null as { x: number; y: number; maju: number } | null, bunyi: 0, usai: false, lagu: false, bingkai: 0, siap: Promise.resolve() as Promise<void> });

  /** Lembar pertama pada keadaan jari sekarang. */
  const lembar = useCallback((goyang = 0): Lembar[] => {
    const m = q.current;
    if (!m.d) return [];
    const [a, b] = rentang(m.d, 0, m.u);
    return [{ i: 0, u: m.u, c: a + m.maju + goyang, r: 19 + Math.min(17, ((m.maju / (b - a)) * 34)) }];
  }, []);
  const minta = useCallback(() => { const m = q.current; if (!m.bingkai) m.bingkai = requestAnimationFrame(() => { m.bingkai = 0; m.g?.gambar(lembar()); }); }, [lembar]);

  useEffect(() => {
    const [el, m, k] = [kotak.current, q.current, dasar.current];
    if (!el || !k) return;
    let hidup = true;
    const buat = async () => {
      const [w, h] = [el.clientWidth, el.clientHeight];
      if (m.usai || !w || (Math.abs(w - m.w) < 2 && Math.abs(h - m.h) < 90)) return;
      m.w = w; m.h = h;
      const x = await siapkanDinding(el).catch(() => null);
      if (!x || !hidup || m.usai || m.w !== w || m.h !== h) return;
      m.d = x;
      lukisDinding(k, x, 0);
      m.g?.lepas(); m.g = null;
      try { m.g = new Kupas(x); el.querySelector('.db-lembar')?.append(m.g.el); m.g.gambar(lembar()); } catch { m.g = null; lukisDinding(k, x, -1); }
      el.setAttribute('data-siap', '');
    };
    m.siap = buat();
    const ro = new ResizeObserver(() => { m.siap = buat(); });
    ro.observe(el);
    return () => { hidup = false; ro.disconnect(); cancelAnimationFrame(m.bingkai); m.bingkai = 0; m.g?.lepas(); m.g = null; m.d = null; m.w = 0; };
  }, [lembar]);

  /* Sudut kertas melambai pelan sampai disentuh. */
  useEffect(() => {
    if (fase !== 'diam' || kurangiGerak()) return;
    let [bingkai, t0] = [0, 0];
    const satu = (t: number) => {
      const m = q.current;
      const p = (t - t0) / 1150;
      if (m.jari || m.usai) { bingkai = 0; return; }
      m.g?.gambar(lembar(p < 1 ? Math.sin(p * Math.PI) * 26 * (1 + 0.25 * Math.sin(p * 9)) : 0));
      bingkai = p < 1 ? requestAnimationFrame(satu) : 0;
    };
    const jam = setInterval(() => { if (!bingkai && !document.hidden) { t0 = performance.now(); bingkai = requestAnimationFrame(satu); } }, 2300);
    return () => { clearInterval(jam); cancelAnimationFrame(bingkai); };
  }, [fase, lembar]);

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
    const [x, k] = [m.d, dasar.current];
    if (!x || !k) return;
    const w = singkat ? SINGKAT : PENUH;
    const r = [0, 1, 2].map((i) => rentang(x, i, i ? ARAH[i] : m.u));
    const awal = m.maju;
    let ke = 0;
    const bunyi = [false, false, false];
    const t0 = performance.now();
    const satu = (kini: number) => {
      const t = Math.max(0, kini - t0);
      const daftar: Lembar[] = [];
      for (let i = 2; i >= 0; i--) {
        const p = (t - w.mulai[i]) / w.lama[i];
        if (p <= 0) continue;
        if (!bunyi[i]) { bunyi[i] = true; if (i) sobek(i * 5); setTimeout(() => { bunyiLepas(); getar(12); }, w.lama[i] * 0.55); }
        const [a, b] = r[i];
        const f = (t - w.mulai[i] - w.lama[i] * 0.78) / w.jatuh;
        if (f >= 1) continue;
        const s = i ? 8 : awal;
        const [jx, jy] = i === 0 ? m.u : ARAH[i];
        const j = Math.max(0, f);
        daftar.push({ i, u: i ? ARAH[i] : m.u, c: a + s + ((b - a) * 1.04 - s) * halus(p), r: 24 + 26 * halus(p), jatuh: [jx * j * 160, jy * j * 60 + j * j * (x.h * 1.7), j * j * (i === 1 ? -0.7 : 0.6)] });
      }
      /* Dinding di belakang berganti saat lapis berikutnya mulai terkelupas. */
      let baru = 0;
      for (let i = 1; i < 3; i++) if (t >= w.mulai[i]) baru = i;
      if (baru !== ke) { ke = baru; lukisDinding(k, x, ke); }
      m.g?.gambar(daftar);
      if (t < w.mulai[2] + w.lama[2] * 0.78 + w.jatuh) m.bingkai = requestAnimationFrame(satu); else m.bingkai = 0;
    };
    cancelAnimationFrame(m.bingkai);
    if (!m.g) {
      /* Tanpa WebGL: lembarnya tidak melengkung, hanya terlepas satu per satu. */
      const jam = LAPIS.map((_, i) => setTimeout(() => { bunyiLepas(); lukisDinding(k, x, i); }, w.mulai[i] + 240));
      return () => jam.forEach(clearTimeout);
    }
    m.bingkai = requestAnimationFrame(satu);
    return () => { cancelAnimationFrame(m.bingkai); m.bingkai = 0; };
  }, [fase, singkat]);

  const letak = (e: PointerEvent<HTMLDivElement>) => { const r = e.currentTarget.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
  const tekan = (e: PointerEvent<HTMLDivElement>) => {
    const m = q.current;
    if (fase !== 'diam' || m.usai || !m.d || (e.target as Element).closest('button')) return;
    m.jari = { ...letak(e), maju: m.maju }; m.bunyi = 0;
    e.currentTarget.setPointerCapture(e.pointerId);
    kotak.current?.setAttribute('data-tarik', '');
  };
  const geser = (e: PointerEvent<HTMLDivElement>) => {
    const m = q.current;
    if (!m.jari || m.usai || !m.d) return;
    const p = letak(e);
    const [dx, dy] = [p.x - m.jari.x, p.y - m.jari.y];
    /* Arah kelupasan pelan-pelan mengikuti jari, tetapi selalu menjauhi sudut kiri atas. */
    if (Math.hypot(dx, dy) > 24) { const a = Math.max(0.42, Math.min(1.25, Math.atan2(dy, dx))); const kini = Math.atan2(m.u[1], m.u[0]); const b = kini + (a - kini) * 0.07; m.u = satuan(Math.cos(b), Math.sin(b)); }
    const lama = m.maju;
    m.maju = Math.max(AWAL, m.jari.maju + (dx * m.u[0] + dy * m.u[1]) * 0.86);
    m.bunyi += Math.abs(m.maju - lama);
    if (m.bunyi > 20) { m.bunyi = 0; sobek(Math.floor(m.maju / 20)); getar(4); }
    minta();
    const [a, b] = rentang(m.d, 0, m.u);
    if (m.maju > (b - a) * CUKUP) jalan();
  };
  const angkat = () => {
    const m = q.current;
    m.jari = null;
    /* Peramban baru mengizinkan suara setelah jari diangkat. */
    if (m.usai) { if (!m.lagu) setTimeout(() => { m.lagu = suara.laguBuka(); }, 0); return; }
    /* Kertas yang sudah terkelupas tidak menempel lagi; ia hanya sedikit membalik. */
    const tuju = m.maju * 0.93;
    const satu = () => { if (m.jari || m.usai) return; m.maju += (tuju - m.maju) * 0.16; m.g?.gambar(lembar()); if (Math.abs(tuju - m.maju) > 0.6) requestAnimationFrame(satu); };
    requestAnimationFrame(satu);
  };
  const sendiri = () => {
    if (kurangiGerak()) { mulai(); return; }
    void Promise.race([q.current.siap, new Promise((r) => setTimeout(r, 2500))]).then(jalan);
  };

  return (
    <div ref={kotak} className="tm-pintu db-pintu" onPointerDown={tekan} onPointerMove={geser} onPointerUp={angkat} onPointerCancel={angkat}>
      <canvas ref={dasar} className="db-dasar" aria-hidden="true" />
      <div className="db-lembar" aria-hidden="true" />
      <svg className="db-ajak" viewBox="0 0 60 60" aria-hidden="true"><path d="M8 8l38 38M46 24v22H24" fill="none" stroke="currentColor" strokeWidth="7" strokeLinecap="square" /></svg>
      <div className="db-contoh db-zaitun db-sapa">
        <div className="tm-sapa">
          <p>Kepada Yth.</p>
          <strong className={d.tamu.length > 22 ? 'tm-panjang' : undefined}>{d.tamu}</strong>
          <p>Tarik sudut kertas yang lepas itu. Kami ada di balik dinding ini.</p>
          <button className="ad-tombol ad-utama" type="button" disabled={fase !== 'diam'} onClick={sendiri}>Kelupas kertasnya</button>
        </div>
      </div>
    </div>
  );
}
