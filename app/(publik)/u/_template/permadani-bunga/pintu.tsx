'use client';

import { useCallback, useEffect, useRef, type PointerEvent } from 'react';
import { usePembuka } from '../adat/akar';
import { getar, kurangiGerak } from '../popup-jawa/gerak';
import type { DataSampul } from '../popup-jawa/tipe';
import { AlatTenun, type Keadaan } from './alat-tenun';
import { BALOK, TEROPONG, UTAMA } from './aset';
import { denting, hentak, kibas, luncur, suara } from './bunyi';

/* Pembuka: tamu menarik teropong menyilang. Setiap silangan mengisi satu pita dan batangnya memadatkan. Setelah tiga
   silangan, permadani menenun dirinya makin cepat sampai ke atas, dikibaskan, lalu menjadi latar sampul. */
const SILANG = 3;
const halus = (t: number) => { const p = Math.max(0, Math.min(1, t)); return p * p * (3 - 2 * p); };
/** Milidetik. `kibas` = mulai dan akhir kibasan; pudarnya pintu ada di sampul.css. */
const PENUH = { naik: 2150, kibas: [2050, 2950], lintas: 15 };
const SINGKAT = { naik: 900, kibas: [860, 1500], lintas: 7 };
const gambarkan = async (src: string) => { const x = new Image(); x.src = src; await x.decode(); return x; };

type Mesin = { g: AlatTenun | null; siap: Promise<void> | null; k: Keadaan; jari: { x: number; y: number; jauh: number } | null; sendiri: boolean; pukul: number; selesai: number; bingkai: number; usai: boolean; lagu: boolean; sentuh: boolean };
const awal = (): Keadaan => ({ F: 0, pita: 30, u: 0.1, arah: 1, padat: 0, angkat: 40, gerigi: 0, kibas: 0, waktu: 0, n: 0, alat: 1 });

export default function Pintu({ d }: { d: DataSampul }) {
  const { fase, singkat, mulai } = usePembuka();
  const kotak = useRef<HTMLDivElement>(null);
  const q = useRef<Mesin>({ g: null, siap: null, k: awal(), jari: null, sendiri: false, pukul: -1, selesai: 0, bingkai: 0, usai: false, lagu: false, sentuh: false });

  const jalan = useCallback(() => {
    const m = q.current;
    if (m.usai) return;
    m.usai = true; m.jari = null;
    getar([14, 40, 20]);
    m.lagu = suara.laguBuka();
    mulai();
  }, [mulai]);

  /** Satu bingkai saat menunggu dan ditarik. */
  const hidup = useCallback(() => {
    const m = q.current;
    if (m.bingkai) return;
    let lalu = performance.now();
    const satu = (t: number) => {
      m.bingkai = 0;
      if (m.usai || !m.g) return;
      const dt = Math.min(0.05, (t - lalu) / 1000); lalu = t;
      const k = m.k; k.waktu += dt;
      if (m.pukul >= 0) {
        /* Batang turun, memadatkan, naik lagi; lalu pitanya menjadi bagian kain. */
        m.pukul += dt / 0.3;
        const p = Math.min(1, m.pukul);
        k.angkat = 40 * Math.abs(1 - 2 * Math.min(1, p * 1.0)) - (p > 0.4 && p < 0.6 ? 14 : 0);
        k.padat = halus((p - 0.3) / 0.3);
        if (p > 0.42 && k.n === m.selesai) { m.selesai++; hentak(m.selesai); getar(12); }
        if (p >= 1) { m.pukul = -1; k.F -= k.pita; k.u = 0; k.arah = k.arah > 0 ? -1 : 1; k.padat = 0; k.n++; k.angkat = 40; if (k.n >= SILANG) { jalan(); return; } luncur(k.n); }
      } else {
        /* Belum disentuh: teropongnya maju mundur sedikit sebagai ajakan. Diketuk: menyilang sendiri. */
        if (m.sendiri) k.u = Math.min(1, k.u + dt * 1.9);
        else if (!m.sentuh) k.u = 0.16 + 0.13 * Math.sin(k.waktu * 1.7);
        k.angkat += (40 - k.angkat) * (1 - Math.exp(-dt * 9));
        if (k.u >= 1) { m.sendiri = false; m.pukul = 0; }
      }
      m.g.gambar(k);
      if (!document.hidden && !kurangiGerak()) m.bingkai = requestAnimationFrame(satu);
    };
    m.bingkai = requestAnimationFrame(satu);
  }, [jalan]);

  useEffect(() => {
    const [el, m] = [kotak.current, q.current];
    if (!el) return;
    let ada = true;
    Object.assign(m, { usai: false, jari: null, sendiri: false, pukul: -1, selesai: 0, lagu: false, sentuh: false });
    const ukur = () => {
      const [w, h] = [el.clientWidth, el.clientHeight];
      if (!m.g || m.usai || !w) return;
      const kartu = el.querySelector<HTMLElement>('.pb-sapa');
      const datar = h < 520 && w > h;
      m.g.ukuran(w, h);
      m.k = { ...awal(), waktu: m.k.waktu, pita: Math.max(24, h * 0.038), F: datar ? h * 0.66 : Math.min(h * 0.72, (kartu?.offsetTop ?? h * 0.7) - 30) };
      m.selesai = 0; m.pukul = -1; m.g.gambar(m.k);
    };
    m.siap = (async () => {
      const [utama, teropong, balok, lungsin] = await Promise.all([UTAMA.src, TEROPONG.src, BALOK.src, '/permadani-bunga/lungsin.webp'].map(gambarkan));
      if (!ada) return;
      m.g = new AlatTenun({ utama, teropong, balok, lungsin });
      el.querySelector('.pb-alat')?.append(m.g.el); ukur(); hidup();
      el.setAttribute('data-siap', '');
    })().catch(() => { el.setAttribute('data-tanpa', ''); });
    const ro = new ResizeObserver(ukur);
    ro.observe(el);
    const tampak = () => { if (!document.hidden) hidup(); };
    document.addEventListener('visibilitychange', tampak);
    return () => { ada = false; ro.disconnect(); document.removeEventListener('visibilitychange', tampak); cancelAnimationFrame(m.bingkai); m.bingkai = 0; m.g?.el.remove(); m.g = null; };
  }, [hidup]);

  useEffect(() => {
    if (fase !== 'main') return;
    const m = q.current;
    if (!m.g) return;
    const w = singkat ? SINGKAT : PENUH;
    const k = m.k;
    const [F0, p0, n0, a0, w0, t0] = [k.F, k.pita, k.n, k.arah, k.waktu, performance.now()];
    let [lintas, bunyi, dikibas] = [-1, 0, false];
    const satu = (kini: number) => {
      const t = Math.max(0, kini - t0);
      const p = Math.min(1, t / w.naik);
      const e = p ** 1.75;
      k.waktu = w0 + t / 1000;
      k.F = F0 + (-70 - F0) * e;
      const f = w.lintas * p ** 1.3;
      const i = Math.floor(f);
      k.u = f - i; k.n = n0 + i; k.arah = i % 2 ? (a0 > 0 ? -1 : 1) : a0;
      k.pita = p0 * 0.8; k.padat = 0.15; k.gerigi = Math.min(1, p * 5); k.angkat = 14 + 34 * Math.abs(Math.cos((f - i) * Math.PI));
      if (i !== lintas) { lintas = i; if (t - bunyi > 85 && p < 0.98) { bunyi = t; if (i % 2) hentak(i); else luncur(i); getar(5); } }
      const [b0, b1] = w.kibas;
      if (t > b0 && !dikibas) { dikibas = true; kibas(); setTimeout(() => denting(0), 260); }
      k.kibas = t > b0 ? Math.sin(Math.PI * Math.min(1, (t - b0) / (b1 - b0))) : 0;
      m.g?.gambar(k);
      m.bingkai = t < b1 ? requestAnimationFrame(satu) : 0;
    };
    cancelAnimationFrame(m.bingkai);
    m.bingkai = requestAnimationFrame(satu);
    return () => { cancelAnimationFrame(m.bingkai); m.bingkai = 0; };
  }, [fase, singkat]);

  const tekan = (e: PointerEvent<HTMLDivElement>) => {
    const m = q.current;
    if (fase !== 'diam' || m.usai || !m.g || (e.target as Element).closest('button')) return;
    m.jari = { x: e.clientX, y: e.clientY, jauh: 0 };
    if (!m.sentuh) { m.sentuh = true; luncur(0); }
    e.currentTarget.setPointerCapture(e.pointerId);
    kotak.current?.setAttribute('data-tarik', '');
    hidup();
  };
  const geser = (e: PointerEvent<HTMLDivElement>) => {
    const m = q.current;
    if (!m.jari || m.usai || !m.g) return;
    /* Arah apa pun dihitung, jadi tamu yang mengusap naik turun tetap bisa menenun. */
    const j = Math.abs(e.clientX - m.jari.x) + Math.abs(e.clientY - m.jari.y) * 0.45;
    m.jari.x = e.clientX; m.jari.y = e.clientY; m.jari.jauh += j;
    if (m.pukul < 0) m.k.u = Math.min(1, m.k.u + (j * 1.35) / m.g.w);
    if (kurangiGerak()) { if (m.k.u >= 1) { m.k.F -= m.k.pita; m.k.u = 0; m.k.n++; if (m.k.n >= SILANG) { jalan(); return; } } m.g.gambar(m.k); }
  };
  const lepas = () => {
    const m = q.current;
    if (m.jari && m.jari.jauh < 12) m.sendiri = true;
    m.jari = null;
    /* Peramban baru mengizinkan suara setelah jari diangkat. */
    if (m.usai && !m.lagu) setTimeout(() => { m.lagu = suara.laguBuka(); }, 0);
  };
  const sendiri = () => {
    if (kurangiGerak()) { mulai(); return; }
    void Promise.race([q.current.siap, new Promise((r) => setTimeout(r, 2500))]).then(jalan);
  };

  return (
    <div ref={kotak} className="tm-pintu pb-pintu" onPointerDown={tekan} onPointerMove={geser} onPointerUp={lepas} onPointerCancel={lepas}>
      <i className="pb-cadang" aria-hidden="true" />
      <div className="pb-alat" aria-hidden="true" />
      <svg className="pb-ajak" viewBox="0 0 90 40" aria-hidden="true"><path d="M6 20h74M62 5l18 15-18 15" fill="none" stroke="currentColor" strokeWidth="6" /></svg>
      <div className="pb-sapa pb-wol pb-b-merah">
        <div className="tm-sapa">
          <p>Kepada Yth.</p>
          <strong className={d.tamu.length > 22 ? 'tm-panjang' : undefined}>{d.tamu}</strong>
          <p>Tarik teropongnya menyilang. Permadani kami ditenun untuk Anda.</p>
          <button className="ad-tombol ad-utama" type="button" disabled={fase !== 'diam'} onClick={sendiri}>Tenun permadaninya</button>
        </div>
      </div>
    </div>
  );
}
