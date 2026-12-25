'use client';

import { useCallback, useEffect, useRef, type PointerEvent } from 'react';
import { usePembuka } from '../adat/akar';
import { getar, kurangiGerak } from '../popup-jawa/gerak';
import type { DataSampul } from '../popup-jawa/tipe';
import { TOSKA } from './aset';
import { angkat, cebur, lorod, suara, tetes } from './bunyi';
import { Celupan, type Keadaan } from './celupan';

/* Pembuka: tamu menarik kain ke bak celup di bawahnya. Setelah celupan pertama cukup tinggi, dua celupan berikutnya
   berjalan sendiri, malamnya dilorod, dan kain jadinya tetap tinggal sebagai latar sampul. */
const JAUH = 99999;
const halus = (t: number) => { const p = Math.max(0, Math.min(1, t)); return p * p * (3 - 2 * p); };
const antara = (t: number, a: number, b: number) => halus((t - a) / (b - a));
/** Milidetik. `celup`: [mulai turun, terendam, terangkat] untuk celupan kedua dan ketiga. Sampai `pudar` harus sama dengan sampul.css. */
const PENUH = { naik: 520, celup: [[600, 1080, 1560], [1600, 2080, 2540]], lorod: [2480, 3180] };
const SINGKAT = { naik: 260, celup: [[0, 1, 2], [200, 560, 900]], lorod: [860, 1320] };

type Mesin = { g: Celupan | null; siap: Promise<void> | null; k: Keadaan; C: number; jari: { y: number; tarik: number } | null; tuju: number; bingkai: number; usai: boolean; lagu: boolean; bunyi: number; t0: number };

export default function Pintu({ d }: { d: DataSampul }) {
  const { fase, singkat, mulai } = usePembuka();
  const kotak = useRef<HTMLDivElement>(null);
  const q = useRef<Mesin>({ g: null, siap: null, k: { waktu: 0, tarik: 0, cair: 0, batas: [0, JAUH, JAUH], air: 0, lorod: 0, kibar: 0 }, C: 0, jari: null, tuju: 0, bingkai: 0, usai: false, lagu: false, bunyi: 0, t0: 0 });

  /** Satu bingkai saat menunggu dan ditarik: kain mengejar jari, warnanya merayap naik pelan. */
  const hidup = useCallback(() => {
    const m = q.current;
    if (m.bingkai) return;
    let lalu = performance.now();
    const satu = (t: number) => {
      m.bingkai = 0;
      if (m.usai || !m.g) return;
      const dt = Math.min(0.05, (t - lalu) / 1000); lalu = t;
      const k = m.k; k.waktu += dt;
      /* Selama belum disentuh, kain turun sedikit lalu naik lagi sebagai ajakan. */
      const ajak = m.jari || k.batas[0] < m.C - 60 ? 0 : Math.max(0, Math.sin(k.waktu * 1.35)) ** 3 * 22;
      const tuju = m.jari ? m.tuju : ajak;
      const dulu = k.tarik;
      k.tarik += (tuju - k.tarik) * (1 - Math.exp(-dt * (m.jari ? 18 : 5)));
      k.kibar += (Math.min(1, Math.abs(k.tarik - dulu) / Math.max(dt, 0.004) / 900) - k.kibar) * 0.12;
      k.batas[0] = Math.min(k.batas[0], m.C - k.tarik - 16);
      if (!m.jari && k.batas[0] < m.C - 60) k.batas[0] -= dt * 9;
      m.g.gambar(k);
      if (!document.hidden && !kurangiGerak()) m.bingkai = requestAnimationFrame(satu);
    };
    m.bingkai = requestAnimationFrame(satu);
  }, []);

  useEffect(() => {
    const [el, m] = [kotak.current, q.current];
    if (!el) return;
    let ada = true;
    m.usai = false; m.jari = null; m.tuju = 0; m.lagu = false;
    const ukur = () => {
      const [w, h] = [el.clientWidth, el.clientHeight];
      if (!m.g || m.usai || !w) return;
      const kartu = el.querySelector<HTMLElement>('.bb-sapa');
      m.C = Math.max(h * 0.34, (kartu?.offsetTop ?? h * 0.7) - 42);
      m.g.ukuran(w, h);
      m.k = { waktu: m.k.waktu, tarik: 0, cair: m.C, batas: [m.C - 18, JAUH, JAUH], air: 0, lorod: 0, kibar: 0 };
      m.g.gambar(m.k);
    };
    m.siap = (async () => {
      const im = new Image(); im.src = TOSKA.src; await im.decode();
      if (!ada) return;
      try { m.g = new Celupan(im); el.querySelector('.bb-bak')?.append(m.g.el); ukur(); hidup(); } catch { el.setAttribute('data-tanpa', ''); }
      el.setAttribute('data-siap', '');
    })().catch(() => { el.setAttribute('data-tanpa', ''); });
    const ro = new ResizeObserver(ukur);
    ro.observe(el);
    const tampak = () => { if (!document.hidden) hidup(); };
    document.addEventListener('visibilitychange', tampak);
    return () => { ada = false; ro.disconnect(); document.removeEventListener('visibilitychange', tampak); cancelAnimationFrame(m.bingkai); m.bingkai = 0; m.g?.lepas(); m.g = null; };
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
    if (!m.g) return;
    const w = singkat ? SINGKAT : PENUH;
    const [k, C, H, awal, b0] = [m.k, m.C, m.g.h, m.k.tarik, m.k.batas[0]];
    const jauh = C - H * 0.06;
    const bunyi = new Set<string>();
    const sekali = (n: string, f: () => void) => { if (!bunyi.has(n)) { bunyi.add(n); f(); getar(9); } };
    const [t0, w0] = [performance.now(), k.waktu];
    const satu = (kini: number) => {
      const t = Math.max(0, kini - t0);
      k.waktu = w0 + t / 1000;
      let tarik = awal * (1 - antara(t, 0, w.naik));
      k.batas[0] = b0 + (-90 - b0) * antara(t, 0, w.naik * 1.5);
      sekali('angkat', angkat);
      w.celup.forEach(([a, b, c], i) => {
        if (t < a) return;
        sekali(`c${i}`, cebur);
        const turun = t < b ? antara(t, a, b) : 1 - antara(t, b, c);
        tarik = Math.max(tarik, turun * jauh);
        k.batas[i + 1] = Math.min(k.batas[i + 1], C - turun * jauh - 16, t > b ? H * 0.06 - 110 * antara(t, b, c) : JAUH);
        if (t > b) sekali(`a${i}`, angkat);
      });
      k.air = antara(t, w.naik * 0.7, w.celup[0][0] + 60) + antara(t, (w.celup[0][1] + w.celup[0][2]) / 2, w.celup[1][0] + 60);
      const [l0, l1] = w.lorod;
      if (t > l0) sekali('lorod', lorod);
      k.lorod = t > l0 ? ((t - l0) / (l1 - l0)) * (H + 120) : 0;
      k.cair = C + (H + 40 - C) * antara(t, l0 - 160, l0 + 320);
      k.tarik = tarik;
      k.kibar = 0.28 * Math.sin(Math.min(1, t / 400) * Math.PI) + 0.8 * antara(t, l0 - 400, l0) * (1 - antara(t, l0 + 60, l1 + 160));
      m.g?.gambar(k);
      if (t < l1 + 420) m.bingkai = requestAnimationFrame(satu); else m.bingkai = 0;
    };
    cancelAnimationFrame(m.bingkai);
    m.bingkai = requestAnimationFrame(satu);
    return () => { cancelAnimationFrame(m.bingkai); m.bingkai = 0; };
  }, [fase, singkat]);

  const tekan = (e: PointerEvent<HTMLDivElement>) => {
    const m = q.current;
    if (fase !== 'diam' || m.usai || !m.g || (e.target as Element).closest('button')) return;
    m.jari = { y: e.clientY, tarik: m.k.tarik }; m.tuju = m.k.tarik; m.bunyi = 0;
    e.currentTarget.setPointerCapture(e.pointerId);
    kotak.current?.setAttribute('data-tarik', '');
    hidup();
  };
  const geser = (e: PointerEvent<HTMLDivElement>) => {
    const m = q.current;
    if (!m.jari || m.usai || !m.g) return;
    const dulu = m.tuju;
    m.tuju = Math.max(0, Math.min(m.C - 4, m.jari.tarik + (e.clientY - m.jari.y) * 1.2));
    m.bunyi += Math.abs(m.tuju - dulu);
    if (m.bunyi > 38) { m.bunyi = 0; tetes(Math.floor(m.tuju / 38)); getar(4); }
    if (kurangiGerak()) { m.k.tarik = m.tuju; m.k.batas[0] = Math.min(m.k.batas[0], m.C - m.tuju - 16); m.g.gambar(m.k); }
    if (m.tuju > Math.min(m.C * 0.62, 330)) jalan();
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
    <div ref={kotak} className="tm-pintu bb-pintu" onPointerDown={tekan} onPointerMove={geser} onPointerUp={lepas} onPointerCancel={lepas}>
      <i className="bb-cadang" aria-hidden="true" />
      <div className="bb-bak" aria-hidden="true" />
      <svg className="bb-ajak" viewBox="0 0 40 80" aria-hidden="true"><path d="M20 6v62M4 50l16 20 16-20" fill="none" stroke="currentColor" strokeWidth="6" /></svg>
      <div className="bb-mori bb-pink bb-sapa">
        <div className="tm-sapa">
          <p>Kepada Yth.</p>
          <strong className={d.tamu.length > 22 ? 'tm-panjang' : undefined}>{d.tamu}</strong>
          <p>Tarik kainnya ke bawah, ke dalam bak celup. Buketnya mekar untuk Anda.</p>
          <button className="ad-tombol ad-utama" type="button" disabled={fase !== 'diam'} onClick={sendiri}>Celupkan kainnya</button>
        </div>
      </div>
    </div>
  );
}
