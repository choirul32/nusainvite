'use client';

import { useEffect, useRef } from 'react';
import { usePembuka } from '../adat/akar';
import { kerapatan } from '../laris/antre';
import { kurangiGerak } from '../popup-jawa/gerak';
import { acak, NILA, sebarTeks, serpih, tabur, type Butir } from './huruf';

const LAMA = 1500;
/** Milidetik sejak pembuka berjalan sampai bunga pertama terbang; sama dengan --t-nama di dasar.css. */
const MULAI = { penuh: 2700, singkat: 900 };

/** Di bawah ukuran ini huruf bunga sulit dibaca (nama panjang): hurufnya dibiarkan bertinta dan bunganya mengapit di kiri kanan. */
const TERBACA = 46;
function apit(h1: HTMLElement, x0: number, l: number, t: number): Butir[] {
  const r = acak(9);
  /* offsetLeft kata dihitung dari kotak nama; semua disamakan ke koordinat panggung lalu ke kotak h1 (x0). */
  const papan = h1.parentElement;
  const [pk, pl] = [papan?.offsetLeft ?? 0, papan?.offsetWidth ?? l];
  const kata = [...h1.querySelectorAll<HTMLElement>('.tm-kata')];
  const a = Math.min(...kata.map((k) => k.offsetLeft)) + pk - x0;
  const b = Math.max(...kata.map((k) => k.offsetLeft + k.offsetWidth)) + pk - x0;
  const ruang = Math.min(74, a + x0 - pk - 6, pk + pl - b - x0 - 6);
  if (ruang < 16) return [];
  return Array.from({ length: 64 }, (_, i) => {
    const sisi = i % 2; const v = (r() + r()) / 2; const jauh = 9 + r() * r() * (ruang - 9);
    return { x: sisi ? b + jauh : a - jauh, y: t * (0.1 + v * 0.8), k: i % 7 === 0 ? 5 : NILA[Math.floor(r() * NILA.length)], r: r() * 6.283, u: 0.7 + r() * 0.8 };
  });
}

/** Nama di sampul: bunga pres beterbangan dari tepi lembar lalu rebah menutupi hurufnya. Teks aslinya tetap ada di bawah. */
export default function NamaBunga() {
  const kanvas = useRef<HTMLCanvasElement>(null);
  const { fase, singkat } = usePembuka();
  useEffect(() => {
    const el = kanvas.current;
    const wadah = el?.closest<HTMLElement>('.tm-panggung');
    const h1 = wadah?.querySelector<HTMLElement>('.tm-nama h1');
    const c = el?.getContext('2d');
    if (!el || !wadah || !h1 || !c || fase === 'diam') return;
    let hidup = true; let bingkai = 0;
    const t0 = performance.now();
    let jadi: { im: HTMLImageElement; b: (Butir & { ax: number; ay: number; tunda: number; putar: number })[]; u: number; s: number } | null = null;

    const lukis = (kini: number) => {
      if (!jadi) return false;
      const { im, b, u, s } = jadi;
      c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, el.width, el.height);
      let sisa = false;
      for (const x of b) {
        const p = Math.min(1, Math.max(0, (kini - x.tunda) / LAMA));
        if (p < 1) sisa = true;
        if (p <= 0) continue;
        const e = 1 - (1 - p) ** 3;
        const q = 1 - e;
        tabur(c, im, x.k, x.x + (x.ax - x.x) * q + Math.sin(p * 5 + x.r) * q * 26, x.y + (x.ay - x.y) * q, u * x.u * (1 + q * 1.1), x.r + x.putar * q, s);
      }
      return sisa;
    };
    const susun = async (gerak: boolean) => {
      const gaya = getComputedStyle(h1);
      const px = parseFloat(gaya.fontSize);
      await document.fonts?.load(`400 ${px}px 'HB Vidaloka'`).catch(() => null);
      const im = await serpih();
      if (!hidup) return;
      const w = wadah.getBoundingClientRect();
      const s = kerapatan();
      const [L, T] = [Math.round(w.width), Math.round(w.height)];
      if (el.width !== Math.round(L * s) || el.height !== Math.round(T * s)) { el.width = Math.round(L * s); el.height = Math.round(T * s); }
      /* Letak tata akhir: transform animasi huruf diabaikan dengan memakai kotak induknya. */
      const kotak = h1.getBoundingClientRect();
      const [x0, y0] = [kotak.left - w.left - 8, kotak.top - w.top - 8];
      const huruf = [...h1.querySelectorAll<HTMLElement>('b')].map((b) => { let [x, y] = [0, 0]; for (let e: HTMLElement | null = b; e && e !== wadah; e = e.offsetParent as HTMLElement | null) { x += e.offsetLeft; y += e.offsetTop; } return { t: b.textContent ?? '', x: x - x0, y: y - y0, h: b.offsetHeight }; });
      const [lk, tk] = [kotak.width + 16, kotak.height + 16];
      const butir = px >= TERBACA ? sebarTeks((d) => {
        d.font = `400 ${px}px 'HB Vidaloka', Georgia, serif`; d.textBaseline = 'alphabetic';
        for (const b of huruf) { const m = d.measureText(b.t); const [a, z] = [m.fontBoundingBoxAscent, m.fontBoundingBoxDescent]; d.fillText(b.t, b.x, b.y + (b.h - a - z) / 2 + a); }
      }, lk, tk, Math.max(3, px * 0.066), 11, NILA) : apit(h1, x0, lk, tk);
      const r = acak(5);
      const awal = gerak ? (singkat ? MULAI.singkat : MULAI.penuh) : -LAMA * 3;
      jadi = {
        im, s, u: px >= TERBACA ? px * 0.155 : 14,
        b: butir.map((x) => { const sisi = r(); return { ...x, x: x.x + x0, y: x.y + y0, ax: sisi < 0.5 ? L * (r() * 0.14 - 0.04) : L * (0.9 + r() * 0.14), ay: T * (0.5 + r() * 0.3), tunda: awal + (x.x / Math.max(1, kotak.width)) * 620 + r() * 380, putar: (r() - 0.5) * 7 }; }),
      };
      cancelAnimationFrame(bingkai);
      const satu = (k: number) => { if (hidup && lukis(k - t0)) bingkai = requestAnimationFrame(satu); };
      if (gerak) bingkai = requestAnimationFrame(satu); else lukis(0);
    };
    const gerak = fase === 'main' && !kurangiGerak();
    void susun(gerak).catch(() => {});
    let lebar = wadah.offsetWidth;
    let tinggi = wadah.offsetHeight;
    const ro = new ResizeObserver(() => { if (wadah.offsetWidth === lebar && wadah.offsetHeight === tinggi) return; lebar = wadah.offsetWidth; tinggi = wadah.offsetHeight; void susun(false).catch(() => {}); });
    ro.observe(wadah);
    return () => { hidup = false; cancelAnimationFrame(bingkai); ro.disconnect(); };
  }, [fase, singkat]);
  return <canvas ref={kanvas} className="hb-nama-bunga" aria-hidden="true" />;
}
