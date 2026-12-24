'use client';

import { useCallback, useRef } from 'react';
import { pecahkan, type Titik } from '../retak-emas/retak';
import { useCetak, type Lukis } from './cetak';
import { acak, garisTepi, jejak, lukisBidang, muatIsi, sapuan, sudutSaja, type Isi } from './kuas';

const ISI: Isi[] = ['liku', 'arsir', 'daun', 'ketupat', 'segi', 'papan', 'jalur', 'tulang'];
/** Kaki sampul: jajaran bidang bermotif, lalu kertas besar tempat nama mempelai. */
export function KakiSampul() {
  const el = useRef<HTMLDivElement>(null);
  const siapkan = useCallback(async (l: number, t: number): Promise<Lukis[]> => {
    const peti = await muatIsi(ISI);
    const r = acak(12);
    const n = Math.max(6, Math.round(l / 74));
    /* Garis kertas: rendah di kiri, naik ke kanan, dengan satu lekukan tajam. */
    const g: Titik[] = [[-10, 74], [l * 0.3, 58], [l * 0.46, 76], [l + 10, 46]];
    const di = (x: number) => { const i = Math.max(1, g.findIndex((q) => q[0] >= x)); const [a, b] = [g[i - 1], g[i]]; return a[1] + ((b[1] - a[1]) * (x - a[0])) / (b[0] - a[0]); };
    const pita = Array.from({ length: n }, (_, i): Titik[] => { const [a, b] = [(i / n) * l - 8, ((i + 1) / n) * l + 8]; return [[a - 6 + r() * 14, di(a) - 34 - r() * 26], [b - 12 + r() * 14, di(b) - 30 - r() * 28], [b, di(b) + 12], [a, di(a) + 12]]; });
    const kertas: Titik[] = [...g, [l + 10, t + 10], [-10, t + 10]];
    return [(c) => pita.forEach((p, i) => { c.save(); c.shadowColor = 'rgba(16,8,20,.45)'; c.shadowBlur = 9; jejak(c, p); c.fillStyle = '#333'; c.fill(); c.restore(); lukisBidang(c, p, { isi: ISI[(i * 3) % ISI.length], peti, i, lebar: 92 }); garisTepi(c, p, r, 3.4, '#17121c', 0.1); }), (c) => {
      c.save(); c.shadowColor = 'rgba(16,8,20,.5)'; c.shadowBlur = 16; c.shadowOffsetY = -2; jejak(c, kertas); c.fillStyle = '#f8efdd'; c.fill(); c.restore();
      c.save(); jejak(c, kertas); c.clip();
      const { keping } = pecahkan({ w: l, h: t, n: Math.round(5 + l / 200), benih: 5, goyang: 0 });
      keping.forEach((k, i) => lukisBidang(c, k.p, { isi: (['#f8efdd', '#f3e5cb', '#faf3e4', '#f1dccb'] as Isi[])[i % 4], peti: { cat: peti.cat }, i, pekat: 0.26 }));
      keping.forEach((k) => garisTepi(c, sudutSaja(k.p), r, 1.3, '#c9b592', 0.4));
      c.restore();
      g.slice(1).forEach((b, i) => sapuan(c, g[i], b, 6, '#17121c', r));
    }];
  }, []);
  useCetak(el, siapkan);
  return <div ref={el} className="tk-kaki-sampul" aria-hidden="true" />;
}
