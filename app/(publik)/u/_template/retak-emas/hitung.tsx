'use client';

import { useCallback, useRef } from 'react';
import { dua, sudahTiba, useHitung } from '../adat/pakai-hitung';
import { useCetak, type Cetakan } from './cetak';
import { jejak, lukisCelah, lukisKeping, lukisTebal, muatMotif, type Isi } from './glasir';
import { kotakPatah } from './panel';
import { acak, pecahkan } from './retak';

const TEPI: Isi[] = ['kisi', 'koral', 'ombak', 'sulur'];

/** Hitung mundur di satu papan yang pecah empat: hari di keping besar, sisanya di tiga keping bawah. */
export default function Hitung({ target, label }: { target: string; label: string }) {
  const el = useRef<HTMLDivElement>(null);
  const sisa = useHitung(target);
  const siapkan = useCallback(async (l: number, t: number): Promise<Cetakan> => {
    const m = await muatMotif(TEPI);
    const o = { w: l, h: t, n: 0, benih: 6, awal: kotakPatah(l, t, 12, 16, acak(9), 10) };
    const [u, v] = [l * 0.24, t * 0.2];
    /* Empat keping utama, lalu tiap pojok papan diberi beling bermotif. */
    const p = pecahkan({ ...o, belahan: [
      { di: [l / 2, 30], x: l / 2, y: t * 0.6, s: -0.07 },
      { di: [30, t * 0.8], x: l * 0.35, y: t * 0.8, s: 1.44 }, { di: [l - 40, t * 0.8], x: l * 0.67, y: t * 0.8, s: 1.72 },
      { di: [16, 18], x: u / 2, y: v / 2, s: Math.atan2(-v, u) }, { di: [l - 16, 18], x: l - u * 0.66, y: v * 0.62, s: Math.atan2(v, u) },
      { di: [16, t - 26], x: u * 0.36, y: t - v * 0.4, s: Math.atan2(v, u) }, { di: [l - 16, t - 26], x: l - u * 0.4, y: t - v * 0.42, s: Math.atan2(-v, u) },
    ] });
    const luar = pecahkan(o).keping[0];
    const besar = p.keping.map((k, i) => [k.luas, i]).sort((a, b) => b[0] - a[0]).slice(0, 4).map((x) => x[1]);
    return {
      jalur: p.jalur, total: p.total, emas: { lebar: 7, w: l, h: t },
      dasar: (c) => {
        c.save(); c.shadowColor = 'rgba(6,10,34,.7)'; c.shadowBlur = 20; c.shadowOffsetY = 15; jejak(c, luar.p); c.fillStyle = '#8f8676'; c.fill(); c.restore();
        lukisTebal(c, luar, 8);
        let n = 0;
        p.keping.forEach((k, i) => lukisKeping(c, k, { isi: besar.includes(i) ? 'susu' : TEPI[n++ % 4], motif: m, i, lebar: 200 }));
        lukisCelah(c, p.jalur);
      },
    };
  }, []);
  useCetak(el, siapkan);
  if (sudahTiba(sisa)) return <h2 className="ad-judul">Hari bahagia sudah tiba</h2>;
  const kecil: [string, string][] = [[sisa ? dua(sisa.jam) : '--', 'jam'], [sisa ? dua(sisa.menit) : '--', 'menit'], [sisa ? dua(sisa.detik) : '--', 'detik']];
  return (
    <>
      <h2 className="ad-judul ad-m">Menuju {label}</h2>
      <div ref={el} className="re-hitung" role="timer" aria-live="off" aria-label={sisa ? `${sisa.hari} hari ${sisa.jam} jam ${sisa.menit} menit lagi` : 'Menghitung waktu'}>
        <p><b>{sisa ? sisa.hari : '--'}</b><span>hari lagi</span></p>
        <ul>{kecil.map(([a, n]) => <li key={n}><b>{a}</b><span>{n}</span></li>)}</ul>
      </div>
    </>
  );
}
