'use client';

import { useCallback, useRef } from 'react';
import { bidangSampul, EMAS, LEBIH, MOTIF_SAMPUL } from './bidang';
import { useCetak, type Cetakan } from './cetak';
import { jejak, lukisCelah, lukisTebal, lukisUtuh, muatMotif } from './glasir';
import { garisPatah } from './panel';
import type { Titik } from './retak';

/** Bidang utuh di belakang mempelai: retaknya sama dengan pembuka, keping tengahnya memucat. */
export function BidangSampul() {
  const el = useRef<HTMLDivElement>(null);
  const siapkan = useCallback(async (l: number, t: number): Promise<Cetakan> => {
    const m = await muatMotif(MOTIF_SAMPUL);
    const { p, resep, pucat } = bidangSampul(l, t);
    const [w, h] = [l + LEBIH * 2, t + LEBIH * 2];
    return {
      jalur: p.jalur, total: p.total, emas: { lebar: EMAS, w, h },
      dasar: (c) => { c.translate(-LEBIH, -LEBIH); lukisUtuh(c, p, m, { ...resep, pucat }); lukisCelah(c, p.jalur); },
    };
  }, []);
  /* Emas sudah terisi oleh pembuka, jadi di sini langsung utuh. */
  useCetak(el, siapkan, { mulai: 'utuh' });
  return <div ref={el} className="re-panel re-bidang" aria-hidden="true" />;
}

/** Keping susu besar di kaki sampul, tempat nama mempelai. */
export function KepingNama() {
  const el = useRef<HTMLDivElement>(null);
  const siapkan = useCallback(async (l: number, t: number): Promise<Cetakan> => {
    const m = await muatMotif(['awan', 'sulur', 'koral']);
    const tepi = garisPatah(l, 21, 26).map(([x, y]): Titik => [x, y + 26 + Math.abs(x - l / 2) * (l > t * 2 ? 0.02 : 0.07)]);
    const isi: Titik[] = [...tepi, [l + 30, t + 30], [-30, t + 30]];
    return {
      jalur: [{ t: tepi, mulai: 0, panjang: l }], total: l, emas: { lebar: 9, w: l, h: t },
      dasar: (c) => {
        const k = { p: isi, x: l / 2, y: t / 2, luas: l * t };
        c.save(); c.shadowColor = 'rgba(10,16,44,.55)'; c.shadowBlur = 30; jejak(c, isi); c.fillStyle = '#d8cebd'; c.fill(); c.restore();
        lukisTebal(c, k, 5);
        c.save(); jejak(c, isi); c.clip(); c.fillStyle = '#f6f8fa'; c.fillRect(-30, 0, l + 60, t + 30);
        const g = m.awan;
        if (g) { c.globalAlpha = 0.2; const s = Math.max(340, l * 0.5); for (let x = 0; x < l; x += s) for (let y = 0; y < t; y += s) c.drawImage(g, x, y, s, s); }
        c.globalAlpha = 1;
        const p = c.createRadialGradient(l / 2, t * 0.55, 0, l / 2, t * 0.55, Math.min(l * 0.62, 420)); p.addColorStop(0.2, '#f8fafb'); p.addColorStop(1, 'rgba(248,250,251,0)');
        c.fillStyle = p; c.fillRect(-30, 0, l + 60, t + 30); c.restore();
        lukisCelah(c, [{ t: tepi }], 2);
      },
    };
  }, []);
  useCetak(el, siapkan, { mulai: 'utuh' });
  return <div ref={el} className="re-keping-nama" aria-hidden="true" />;
}
