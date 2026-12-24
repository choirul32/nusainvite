'use client';
/* eslint-disable @next/next/no-img-element */

import { useCallback, useEffect, useRef, useState, type CSSProperties, type PointerEvent } from 'react';
import { getar, kurangiGerak } from '../popup-jawa/gerak';
import { BONEKA, BOTOL } from './aset';
import { ding, kejutan, luncur, tumpul } from './bunyi';
import { pilihHadiah, useHadiah } from './hadiah';
import Kejar from './kejar';
import { Kembang } from './kembang';
import { sembur } from './sembur';

/* Lempar gelang: gelang dijentik ke atas dan melengkung ke botol. Sasaran melebar tiap kali meleset;
   lemparan kelima selalu masuk. Gelangnya dua belahan supaya leher botol berada di antaranya. */
const LETAK = [10, 30, 50, 70, 90];
const WARNA = ['#ff5a4d', '#ffcf5a', '#45d8c4'];
const AJAKAN = 'Jentik gelangnya ke atas, ke arah botol.';
type Tahap = 'main' | 'pilih' | 'usai';

export default function Gelang() {
  const lapak = useRef<HTMLDivElement>(null);
  const belakang = useRef<SVGSVGElement>(null);
  const depan = useRef<SVGSVGElement>(null);
  const kanvas = useRef<HTMLCanvasElement>(null);
  const api = useRef<Kembang | null>(null);
  const q = useRef({ jejak: [] as { x: number; y: number; t: number }[], pegang: false, terbang: false, coba: 0, bingkai: 0, x: 0, y: 0 });
  const [tahap, setTahap] = useState<Tahap>('main');
  const [lemparan, setLemparan] = useState(0);
  const [kabar, setKabar] = useState(AJAKAN);
  const hadiah = useHadiah();

  const taruh = useCallback((x: number, y: number, s: number, miring = 0, pisah = false, pudar = 1) => {
    q.current.x = x; q.current.y = y;
    for (const [el, z] of [[belakang.current, pisah ? 1 : 4], [depan.current, 4]] as const) if (el) { el.style.transform = `translate3d(${x}px,${y}px,0) rotate(${miring}rad) scale(${s})`; el.style.zIndex = String(z); el.style.opacity = String(pudar); }
  }, []);
  const pulang = useCallback(() => { const el = lapak.current; if (el) taruh(el.clientWidth / 2, el.clientHeight - 58, 1.7); }, [taruh]);

  useEffect(() => {
    const [el, k, b] = [lapak.current, kanvas.current, q.current];
    if (!el || !k) return;
    const m = kurangiGerak() ? null : new Kembang(k);
    api.current = m;
    const ro = new ResizeObserver(() => { if (!b.terbang) pulang(); });
    ro.observe(el);
    return () => { ro.disconnect(); cancelAnimationFrame(b.bingkai); m?.lepas(); };
  }, [pulang]);

  const menang = (i: number) => {
    setTahap('pilih'); setKabar('Masuk! Pilih satu boneka di rak.');
    ding(i); kejutan(); getar([20, 50, 30]);
    const [k, el] = [api.current, lapak.current];
    if (!el) return;
    sembur(el, LETAK[i], 55, 16, 130);
    [0.25, 0.75, 0.5].forEach((x, j) => setTimeout(() => k?.luncur(el.clientWidth * x, el.clientHeight * (0.2 + j * 0.06), j > 0), j * 330));
  };

  /** xT = tempat jatuh; tenaga 1 = pas di barisan botol. */
  const terbang = (xT: number, tenaga: number) => {
    const [el, b] = [lapak.current, q.current];
    if (!el || b.terbang) return;
    b.terbang = true; b.coba += 1;
    const ke = b.coba;
    const [W, H] = [el.clientWidth, el.clientHeight];
    const botol = LETAK.map((p) => (W * p) / 100);
    const dekat = botol.reduce((a, x, i) => (Math.abs(x - xT) < Math.abs(botol[a] - xT) ? i : a), 0);
    const meleset = Math.abs(botol[dekat] - xT);
    const masuk = ke >= 5 || (meleset < W * (0.045 + ke * 0.018) && Math.abs(tenaga - 1) < 0.34 + ke * 0.14);
    const x1 = masuk ? botol[dekat] : Math.max(20, Math.min(W - 20, xT + (meleset < 26 ? (xT < botol[dekat] ? -30 : 30) : 0)));
    const [x0, y0] = [b.x, b.y];
    const lantai = H * 0.655;
    const y1 = masuk ? H * 0.36 : lantai + (tenaga < 1 ? H * 0.07 : -H * 0.03);
    const awal = performance.now();
    const lama = kurangiGerak() ? 1 : 760;
    luncur();
    const langkah = (kini: number) => {
      const p = Math.min(1, (kini - awal) / lama);
      const s = (kini - awal - lama) / (masuk ? 260 : 620);
      if (p < 1) taruh(x0 + (x1 - x0) * p, y0 + (y1 - y0) * p - H * 0.84 * p * (1 - p), 1.7 - 0.7 * p, Math.sin(p * 14) * 0.3 * (1 - p));
      else if (masuk) {
        const u = Math.min(1, s);
        taruh(x1, y1 + (lantai - y1) * u * u, 1, Math.sin(s * 9) * 0.16 * Math.max(0, 1.6 - s), true);
        if (s >= 1.6) { menang(dekat); return; }
      } else if (s < 1) taruh(x1 + (xT < W / 2 ? -1 : 1) * 40 * s, y1 + H * 0.12 * s * s - Math.sin(s * 3.1) * 16, 1, s * 3, false, 1 - s * s);
      else {
        b.terbang = false; pulang(); tumpul(); setLemparan(ke);
        setKabar(tenaga < 0.8 ? 'Kurang tenaga. Jentik lebih cepat.' : tenaga > 1.3 ? 'Terlalu kuat. Pelan sedikit.' : ke === 4 ? 'Hampir! Yang berikutnya pasti masuk.' : 'Meleset sedikit. Coba lagi.');
        return;
      }
      b.bingkai = requestAnimationFrame(langkah);
    };
    b.bingkai = requestAnimationFrame(langkah);
  };

  const letak = (e: PointerEvent) => { const r = lapak.current?.getBoundingClientRect(); return { x: e.clientX - (r?.left ?? 0), y: e.clientY - (r?.top ?? 0), t: performance.now() }; };
  const tekan = (e: PointerEvent<HTMLDivElement>) => {
    const b = q.current;
    const p = letak(e);
    if (tahap !== 'main' || b.terbang || Math.hypot(p.x - b.x, p.y - b.y) > 90) return;
    b.pegang = true; b.jejak = [p];
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const geser = (e: PointerEvent) => {
    const b = q.current;
    if (!b.pegang) return;
    const p = letak(e);
    b.jejak = [...b.jejak.filter((j) => p.t - j.t < 110), p];
    taruh(p.x, Math.max(p.y, (lapak.current?.clientHeight ?? 0) * 0.62), 1.7);
  };
  const lepas = () => {
    const b = q.current;
    if (!b.pegang) return;
    b.pegang = false;
    const [a, z] = [b.jejak[0], b.jejak[b.jejak.length - 1]];
    const dt = Math.max(16, z.t - a.t);
    const [vx, vy] = [(z.x - a.x) / dt, (z.y - a.y) / dt];
    if (vy > -0.18) { pulang(); setKabar('Jentik ke atas, lalu lepaskan.'); return; }
    terbang(b.x + (vx / -vy) * (lapak.current?.clientHeight ?? 0) * 0.42, Math.min(2.4, -vy / 1.15));
  };
  const bantu = () => {
    const c = q.current.coba;
    terbang(((lapak.current?.clientWidth ?? 0) * LETAK[[1, 3, 2][c % 3]]) / 100 + (c >= 2 ? 0 : 38), 1);
  };
  const pilih = (i: number, el: Element) => {
    if (tahap !== 'pilih') return;
    pilihHadiah(i); setTahap('usai');
    setKabar(`${BONEKA[i].nama} ini milik Anda. Ia menunggu di akhir undangan.`);
    kejutan(); sembur(el, 50, 40, 16, 110);
  };
  const lagi = () => { const b = q.current; b.coba = 0; b.terbang = false; pulang(); setLemparan(0); setTahap('main'); setKabar(AJAKAN); };
  const busur = (d: string) => <><path d={d} /><path d={d} /></>;

  return (
    <>
      <p className="ad-pengantar ad-m">Menangkan boneka untuk dibawa pulang. Paling lama lima lemparan.</p>
      <div ref={lapak} className={`pm-lapak tm-tanpa-ketuk pm-${tahap}`} onPointerDown={tekan} onPointerMove={geser} onPointerUp={lepas} onPointerCancel={lepas} style={{ '--gelang': WARNA[lemparan % 3] } as CSSProperties}>
        <Kejar />
        <ul className="pm-rak">
          {BONEKA.map((x, i) => <li key={x.nama}><button type="button" disabled={tahap !== 'pilih'} aria-pressed={hadiah === i} aria-label={`Pilih boneka ${x.nama}`} onClick={(e) => pilih(i, e.currentTarget)}><img src={x.g.src} alt="" width={x.g.w} height={x.g.h} loading="lazy" draggable={false} /></button></li>)}
        </ul>
        <i className="pm-meja" aria-hidden="true" />
        {LETAK.map((p, i) => <img key={p} className="pm-botol" style={{ left: `${p}%` }} src={BOTOL[i % 3].src} alt="" width={BOTOL[i % 3].w} height={BOTOL[i % 3].h} loading="lazy" draggable={false} />)}
        <svg ref={belakang} className="pm-gelang" viewBox="0 0 72 40" aria-hidden="true">{busur('M4 20A32 12 0 0 1 68 20')}</svg>
        <svg ref={depan} className="pm-gelang" viewBox="0 0 72 40" aria-hidden="true">{busur('M4 20A32 12 0 0 0 68 20')}</svg>
        <canvas ref={kanvas} className="pm-kanvas" aria-hidden="true" />
      </div>
      <p className="tm-ket" role="status">{kabar}</p>
      <div className="ad-baris pm-tengahkan">
        {tahap === 'main' ? <button className="ad-tombol" type="button" onClick={bantu}>Lemparkan untuk saya</button> : null}
        {tahap === 'usai' ? <button className="ad-tombol" type="button" onClick={lagi}>Main lagi</button> : null}
      </div>
    </>
  );
}
