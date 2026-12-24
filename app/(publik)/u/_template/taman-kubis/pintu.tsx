'use client';

import { useCallback, useEffect, useRef, useState, type PointerEvent } from 'react';
import { usePembuka } from '../adat/akar';
import { getar, kurangiGerak } from '../popup-jawa/gerak';
import type { DataSampul } from '../popup-jawa/tipe';
import { acak } from '../retak-emas/retak';
import { LUKISAN } from './aset';
import { BidangGl } from './bidang-gl';
import { BANYAK } from './bidang-lukis';
import { jadi, letak, sapu, suara, susun } from './bunyi';
import { halus, jepit, kotakPenuh, pusat, taruh, terbang, wadah, WATAK } from './gerak';
import { muat } from './muat';
import { Kertas } from './panel';

/* Pembuka: delapan puluh bidang lukisan berserakan. Sapuan jari menyeret banyak bidang sekaligus, dan tiap bidang
   yang tersapu berputar ke tempatnya sampai terlihat dua wajah yang berhadapan. Lalu bidang yang sama menjadi taman. */
type Bidang = { x: number; y: number; r: number; q: number; tuju: number; ox: number; oy: number; vx: number; vy: number };
/** Bagian bidang (di atas kartu) yang harus tersapu sebelum sisanya menyusul sendiri. */
const CUKUP = 0.6;
/** ms sejak mulai: lukisan pembuka utuh lalu berubah menjadi taman. */
const JADWAL = { penuh: { ubah: 1900, lama: 1500 }, singkat: { ubah: 550, lama: 900 } };
export const letakTegak = (l: number, t: number) => (l > t ? 0.1 : 0.5);

export default function Pintu({ d }: { d: DataSampul }) {
  const { fase, singkat, mulai } = usePembuka();
  const tempat = useRef<HTMLDivElement>(null);
  const m = useRef({ usai: false, lagu: false, jauh: 0, bunyi: 0, main: 0, singkat: false, ada: false, b: [] as Bidang[], jari: null as [number, number] | null, l: 1, t: 1, bangun: () => {} });
  const [siap, setSiap] = useState(false);

  const satukan = useCallback(() => {
    const q = m.current;
    if (q.usai) return;
    q.usai = true;
    q.lagu = suara.laguBuka();
    mulai();
  }, [mulai]);

  useEffect(() => {
    const el = tempat.current;
    if (!el) return;
    const q = m.current;
    const k = document.createElement('canvas');
    const gl = BidangGl.buat(k);
    let [hidup, bingkai, lalu] = [true, 0, 0];
    if (!gl) { el.dataset.tanpaGl = '1'; setTimeout(() => { if (hidup) setSiap(true); }, 0); return () => { hidup = false; }; }
    el.prepend(k);
    const o = wadah('pembuka', 'latar');
    const diam = kurangiGerak();
    const [ga, gb] = [LUKISAN.pembuka, LUKISAN.latar];
    const kotak = () => [kotakPenuh(q.l, q.t, ga.w, ga.h, letakTegak(q.l, q.t)), kotakPenuh(q.l, q.t, gb.w, gb.h, letakTegak(q.l, q.t))] as const;
    const tebar = () => {
      q.l = el.clientWidth; q.t = el.clientHeight;
      gl.ukuran(q.l, q.t, Math.min(1.75, window.devicePixelRatio || 1));
      const [ka] = kotak();
      if (!q.b.length) {
        /* Tiap bidang bertukar tempat dengan bidang lain, jadi kanvas tetap penuh warna walau acak. */
        const r = acak(23);
        const tukar = Array.from({ length: BANYAK }, (_, i) => i);
        for (let i = BANYAK - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [tukar[i], tukar[j]] = [tukar[j], tukar[i]]; }
        q.b = tukar.map((j, i) => {
          const [[x, y], [u, v]] = [pusat(o.ua, i, ka), pusat(o.ua, j, ka)];
          return { x: (u - x) / q.l, y: (v - y) / q.t, r: (r() - 0.5) * 4.4, q: diam ? 1 : 0, tuju: diam ? 1 : 0, ox: 0, oy: 0, vx: 0, vy: 0 };
        });
      }
    };
    const langkah = (kini: number) => {
      if (!hidup) return;
      const dt = Math.min(0.04, (kini - (lalu || kini)) / 1000);
      lalu = kini;
      const [ka, kb] = kotak();
      const w = JADWAL[q.singkat ? 'singkat' : 'penuh'];
      const lewat = q.main ? kini - q.main : 0;
      const p = q.main ? jepit((lewat - w.ubah) / w.lama) : 0;
      let gerak = p < 1 && q.main > 0;
      gl.mulai();
      for (let i = 0; i < BANYAK; i++) {
        const b = q.b[i];
        if (p > 0) { terbang(o, i, ka, kb, p, q.l, 0.5, -0.1); gl.bidang(o); continue; }
        if (q.main && lewat > WATAK[i].tunda * (q.singkat ? 60 : 320)) b.tuju = 1;
        b.q += (b.tuju - b.q) * (1 - Math.exp(-dt * (q.main ? (q.singkat ? 13 : 6.4) : 5)));
        b.vx *= Math.exp(-dt * 4); b.vy *= Math.exp(-dt * 4);
        b.ox = (b.ox + b.vx * dt) * Math.exp(-dt * 1.6); b.oy = (b.oy + b.vy * dt) * Math.exp(-dt * 1.6);
        const e = halus(jepit(b.q));
        const s = 1 - e;
        if (s > 0.002 || Math.abs(b.ox) > 0.3) gerak = true;
        const [x, y] = pusat(o.ua, i, ka);
        o.campur = 0; o.pekat = 1; o.angkat = Math.min(1, s * 1.5);
        /* Bidang yang menunggu bernapas pelan, tanda bahwa ia bisa disapu. */
        const napas = Math.sin(kini / 900 + i * 1.7) * s;
        taruh(o, i, ka, ka, 0, x + b.x * q.l * s + b.ox * s, y + b.y * q.t * s + b.oy * s + napas * 3, b.r * s + napas * 0.035 + (b.ox / q.l) * s, 1 + 0.16 * s);
        gl.bidang(o);
      }
      gl.selesai('pembuka', 'latar');
      bingkai = gerak && !diam ? requestAnimationFrame(langkah) : 0;
      if (!bingkai) lalu = 0;
    };
    q.bangun = () => { if (!bingkai && hidup) bingkai = requestAnimationFrame(langkah); };
    const ro = new ResizeObserver(() => { tebar(); if (q.ada) q.bangun(); });
    ro.observe(el);
    void muat(ga.src).then((im) => {
      if (!hidup || !im) { if (hidup) setSiap(true); return; }
      gl.pasang('pembuka', im); q.ada = true; tebar(); q.bangun(); setSiap(true);
      void muat(gb.src).then((x) => { if (hidup && x) gl.pasang('latar', x); });
    });
    return () => { hidup = false; cancelAnimationFrame(bingkai); ro.disconnect(); q.bangun = () => {}; q.b = []; q.ada = false; q.main = 0; gl.lepas(); k.remove(); };
  }, []);

  useEffect(() => {
    if (fase !== 'main') return;
    const q = m.current;
    q.singkat = singkat; q.main = performance.now(); q.bangun();
    susun(); getar([8, 40, 8]);
    const j = setTimeout(() => { jadi(); getar([14, 40, 20]); }, singkat ? 420 : 1150);
    return () => clearTimeout(j);
  }, [fase, singkat]);

  const di = (e: PointerEvent<HTMLElement>): [number, number] => { const r = e.currentTarget.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  /** Seret semua bidang di sekitar jari, dan panggil pulang yang tempatnya di sana. */
  const usap = (x: number, y: number, dx: number, dy: number) => {
    const q = m.current;
    const jauh = Math.hypot(dx, dy);
    q.jauh += jauh;
    if (!q.b.length) { if (q.jauh > 420) satukan(); return; }
    const u = wadah('pembuka', 'pembuka').ua;
    const ka = kotakPenuh(q.l, q.t, LUKISAN.pembuka.w, LUKISAN.pembuka.h, letakTegak(q.l, q.t));
    const R = Math.max(110, Math.min(q.l, q.t) * 0.3);
    let [kunci, atas] = [0, 0];
    q.b.forEach((b, i) => {
      const [hx, hy] = pusat(u, i, ka);
      const s = 1 - b.q;
      const kini = Math.hypot(hx + b.x * q.l * s + b.ox - x, hy + b.y * q.t * s + b.oy - y);
      const rumah = Math.hypot(hx - x, hy - y);
      if (b.tuju < 1) {
        const w = Math.max(0, 1 - kini / R);
        b.vx += dx * w * 9; b.vy += dy * w * 9;
        b.tuju += (jauh / 210) * Math.max(w, 0.85 * Math.max(0, 1 - rumah / R));
        if (b.tuju > 0.42) { b.tuju = 1; const t = performance.now(); if (t - q.bunyi > 85) { q.bunyi = t; if (i % 3) sapu(i); else letak(i); getar(5); } }
      }
      if (hy > 0 && hy < q.t * 0.6 && hx > 0 && hx < q.l) { atas++; if (b.tuju === 1) kunci++; }
    });
    q.bangun();
    if (kunci / Math.max(1, atas) >= CUKUP) satukan();
  };
  const tekan = (e: PointerEvent<HTMLDivElement>) => {
    if (fase !== 'diam' || m.current.usai || (e.target as Element).closest('.tk-sapa')) return;
    const [x, y] = di(e);
    m.current.jari = [x, y];
    e.currentTarget.setPointerCapture(e.pointerId);
    usap(x, y, 26, -26);
  };
  const geser = (e: PointerEvent<HTMLDivElement>) => {
    const q = m.current;
    if (!q.jari || q.usai) return;
    const [x, y] = di(e);
    usap(x, y, x - q.jari[0], y - q.jari[1]);
    q.jari = [x, y];
  };
  const lepas = () => {
    const q = m.current;
    q.jari = null;
    /* Peramban baru mengizinkan suara setelah jari diangkat. */
    if (q.usai && !q.lagu) setTimeout(() => { q.lagu = suara.laguBuka(); }, 0);
  };
  return (
    <div ref={tempat} className={`tm-pintu tk-pintu${siap ? ' tk-siap' : ''}`} onPointerDown={tekan} onPointerMove={geser} onPointerUp={lepas} onPointerCancel={lepas}>
      <Kertas benih={3} isi={['liku', 'arsir', 'daun', 'ketupat']} kelas="tk-sapa">
        <div className="tm-sapa">
          <p>Kepada Yth.</p>
          <strong className={d.tamu.length > 22 ? 'tm-panjang' : undefined}>{d.tamu}</strong>
          <p>Sapukan jari Anda. Tiap bidang mencari tempatnya, sampai terlihat kami berdua.</p>
          <button className="ad-tombol ad-utama" type="button" disabled={fase !== 'diam'} onClick={() => { if (kurangiGerak()) mulai(); else satukan(); }}>Susun lukisannya</button>
        </div>
      </Kertas>
    </div>
  );
}
