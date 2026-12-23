'use client';

import { useEffect, useRef } from 'react';
import { tintaHitam, tintaMerah } from './cetak';
import { cetakPelat, HITAM, MERAH, muatFoto, sumberFoto, sumberInisial } from './halftone';

/* Foto yang dicetak halftone saat masuk layar: pelat merah dulu, lalu hitam. Tanpa foto dipakai inisial. */

type Props = { src: string | null; alt: string; inisial?: string; hitamSaja?: boolean };

export default function FotoCetak({ src, alt, inisial = '&', hitamSaja = false }: Props) {
  const akar = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = akar.current;
    if (!el) return;
    let batal = false;
    const cetak = async () => {
      const [merah, hitam] = el.querySelectorAll('canvas');
      const skala = Math.min(2, window.devicePixelRatio || 1);
      const w = Math.round(el.clientWidth * skala);
      const h = Math.round(el.clientHeight * skala);
      if (!w || !h) return;
      const sel = 3.4 * skala;
      const foto = src ? await muatFoto(src) : null;
      const r = Math.min(w, h) * 0.4;
      const s1 = foto ? sumberFoto(foto, w, h) : await sumberInisial(inisial, w, h, w / 2, h / 2, r, 1);
      if (batal) return;
      if (hitamSaja) cetakPelat(s1, hitam, { warna: HITAM, sudut: 45, sel, tinta: (g) => Math.min(1, g * 1.15), rata: Boolean(foto) });
      else {
        cetakPelat(s1, merah, { warna: MERAH, sudut: 15, sel, tinta: tintaMerah, rata: Boolean(foto) });
        if (foto) cetakPelat(s1, hitam, { warna: HITAM, sudut: 45, sel, tinta: tintaHitam, rata: true });
      }
      el.classList.add('sn-jadi');
    };
    const pantau = new IntersectionObserver((e) => {
      if (!e.some((x) => x.isIntersecting)) return;
      pantau.disconnect();
      void cetak();
    }, { rootMargin: '0px 0px -12% 0px' });
    pantau.observe(el);
    return () => { batal = true; pantau.disconnect(); };
  }, [src, inisial, hitamSaja]);

  return (
    <div className="sn-foto" ref={akar} role="img" aria-label={alt}>
      <canvas aria-hidden="true" />
      <canvas aria-hidden="true" />
    </div>
  );
}
