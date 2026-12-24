'use client';

import { useEffect, useRef } from 'react';
import { kurangiGerak } from '../popup-jawa/gerak';
import { muatGambar } from '../taman/mesin-hampar';
import { Air } from './air';
import { KOI, LATAR } from './aset';
import { tetes } from './bunyi';
import { Koi } from './koi';

/** Air dan koi di panggung. Hidup sejak pembuka sampai sampul: riak di bawah jari, koi mendekati sentuhan. */
export default function Telaga() {
  const air = useRef<HTMLCanvasElement>(null);
  const ikan = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const [ka, ki] = [air.current, ikan.current];
    if (!ka || !ki || kurangiGerak()) return;
    let [bingkai, lalu, hidup, terlihat, sejak, bunyi] = [0, performance.now(), true, true, 0, 0];
    let mesin: Air | null = null;
    let kawanan: Koi | null = null;
    let jari: { x: number; y: number; t: number } | null = null;
    const c = ki.getContext('2d');
    const f = Math.min(1.5, window.devicePixelRatio || 1);
    const ukur = () => { for (const k of [ka, ki]) { k.width = Math.round(k.clientWidth * f); k.height = Math.round(k.clientHeight * f); } };
    ukur();
    const langkah = (kini: number) => {
      bingkai = 0;
      if (!hidup || !terlihat) return;
      const dt = Math.min(0.04, (kini - lalu) / 1000);
      lalu = kini;
      if (!jari && kini - sejak > 1900 && mesin) { sejak = kini; mesin.jatuhkan(Math.random() * ka.width, (0.52 + Math.random() * 0.42) * ka.height, kini / 1000); }
      if (jari && kini - jari.t > 2600) jari = null;
      mesin?.gambar(kini / 1000);
      if (c && kawanan) {
        const [L, T] = [ki.clientWidth, ki.clientHeight];
        kawanan.langkah(dt, kini, jari, L, T);
        c.clearRect(0, 0, ki.width, ki.height);
        kawanan.gambar(c, L, T, f);
      }
      bingkai = requestAnimationFrame(langkah);
    };
    const jalan = () => { if (!bingkai && hidup && terlihat) { lalu = performance.now(); bingkai = requestAnimationFrame(langkah); } };
    const sentuh = (e: PointerEvent) => {
      const r = ka.getBoundingClientRect();
      const [x, y] = [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height];
      if (y > 1 || y < 0.44) return;
      const kini = performance.now();
      const jauh = !jari || Math.hypot((x - jari.x) * r.width, (y - jari.y) * r.height) > 26;
      if (jauh && kini - sejak > 90) { sejak = kini; mesin?.jatuhkan(x * ka.width, y * ka.height, kini / 1000); if (kini - bunyi > 240) { bunyi = kini; tetes(Math.floor(x * 9)); } }
      if (jauh) jari = { x, y, t: kini };
    };
    void muatGambar(LATAR.src).then((im) => { if (im && hidup) { mesin = new Air(ka, im); if (mesin.siap) ka.classList.add('tt-hidup'); } });
    void Promise.all(KOI.map(muatGambar)).then((g) => { if (hidup) kawanan = new Koi(g.filter((x): x is HTMLImageElement => x !== null)); });
    const io = new IntersectionObserver((e) => { terlihat = e[e.length - 1].isIntersecting; jalan(); });
    io.observe(ka);
    window.addEventListener('resize', ukur);
    window.addEventListener('pointermove', sentuh, { passive: true });
    window.addEventListener('pointerdown', sentuh, { passive: true });
    jalan();
    return () => { hidup = false; cancelAnimationFrame(bingkai); io.disconnect(); mesin?.lepas(); window.removeEventListener('resize', ukur); window.removeEventListener('pointermove', sentuh); window.removeEventListener('pointerdown', sentuh); };
  }, []);
  return <><canvas ref={air} className="tt-air" aria-hidden="true" /><canvas ref={ikan} className="tt-ikan" aria-hidden="true" /></>;
}
