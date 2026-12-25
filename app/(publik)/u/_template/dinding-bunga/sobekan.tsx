'use client';

import { useEffect, useRef } from 'react';
import { antre, kerapatan } from '../laris/antre';
import { LAPIS, lukisDinding, siapkanDinding } from './lapis';
import type { Kode } from './motif';
import { lukisSisa, medan, muat, ubin, type Lubang, type Medan } from './sobek';

/** Sisa tiga lapis kertas di sampul, sama persis dengan akhir pembuka. */
export function SisaSampul() {
  const el = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const w = el.current;
    if (!w) return;
    const k = document.createElement('canvas');
    w.append(k);
    let [hidup, l, t] = [true, 0, 0];
    const cetak = () => {
      const [a, b] = [w.clientWidth, w.clientHeight];
      if (!a || (Math.abs(a - l) < 2 && Math.abs(b - t) < 2)) return;
      l = a; t = b;
      void siapkanDinding(w).then((d) => { if (hidup && a === l && b === t) { lukisDinding(k, d, LAPIS.length); w.setAttribute('data-siap', ''); } }).catch(() => {});
    };
    cetak();
    const ro = new ResizeObserver(cetak);
    ro.observe(w);
    return () => { hidup = false; ro.disconnect(); k.remove(); };
  }, []);
  return <div ref={el} className="db-sisa" aria-hidden="true" />;
}

/** Bingkai dari beberapa lapis kertas yang dilubangi sobekan. `lapis` dari yang paling luar: motif dan tebalnya (px). */
export function Sobekan({ lapis, benih }: { lapis: [Kode, number][]; benih: number }) {
  const el = useRef<HTMLDivElement>(null);
  const kunci = JSON.stringify(lapis);
  useEffect(() => {
    const w = el.current;
    if (!w) return;
    const k = document.createElement('canvas');
    w.append(k);
    const isi = JSON.parse(kunci) as [Kode, number][];
    let [hidup, dekat, l, t] = [true, false, 0, 0];
    const cetak = async () => {
      const [a, b] = [w.clientWidth, w.clientHeight];
      if (!dekat || !a || (Math.abs(a - l) < 2 && Math.abs(b - t) < 2)) return;
      l = a; t = b;
      const gambar = await Promise.all(isi.map(([m]) => muat(ubin(m))));
      const D = kerapatan();
      const c = k.getContext('2d');
      if (!c || !hidup) return;
      antre(() => { k.width = Math.round(a * D); k.height = Math.round(b * D); c.setTransform(D, 0, 0, D, 0, 0); });
      for (let i = isi.length - 1; i >= 0; i--) {
        const [m, tebal] = isi[i];
        const s = tebal * 0.24;
        const lubang: Lubang = { kiri: tebal - s, kanan: tebal + s * 0.4, atas: tebal + s * 0.5, bawah: tebal, benih: benih + i * 7, kasar: 0.42 };
        let siap: Medan;
        const masih = () => hidup && a === l && b === t;
        antre(() => { if (masih()) siap = medan(a, b, lubang); });
        for (const f of lukisSisa(c, () => siap, m, gambar[i], D)) antre(() => { if (masih()) f(); });
      }
      antre(() => { if (hidup) w.setAttribute('data-siap', ''); });
    };
    const io = new IntersectionObserver((e) => { if (e[e.length - 1].isIntersecting) { dekat = true; void cetak(); } }, { rootMargin: '250% 0px' });
    const ro = new ResizeObserver(() => { void cetak(); });
    io.observe(w); ro.observe(w);
    return () => { hidup = false; io.disconnect(); ro.disconnect(); k.remove(); };
  }, [kunci, benih]);
  return <div ref={el} className="db-sobekan" aria-hidden="true" />;
}
