'use client';

import { useEffect, type CSSProperties } from 'react';
import { bunyiSorak, bunyiTepuk } from './bunyi';
import { kurangiGerak } from './pakai-efek';

/* Encore sesudah RSVP hadir: sorak + tepuk tangan, lampu penuh, konfeti, lalu hilang sendiri.
   Dengan prefers-reduced-motion hanya suaranya yang diputar (stempel & toast tetap memberi kabar). */

const SOROT = [
  ['-150px', '-16deg', '#ff5c86'], ['-50px', '-5deg', '#ffb43a'], ['50px', '5deg', '#5cc8ff'], ['150px', '16deg', '#ff5c86'],
];
const LAMA = 3200;

type Props = { konfeti: (x: number, y: number, jumlah?: number, sebar?: number) => void; onSelesai: () => void };

export default function Encore({ konfeti, onSelesai }: Props) {
  useEffect(() => {
    bunyiSorak(3, 0.13);
    bunyiTepuk(3);
    const w = window.innerWidth;
    const h = window.innerHeight;
    const jadwal = [[250, 0.15], [600, 0.85], [1000, 0.5], [1500, 0.25], [1500, 0.75]]
      .map(([t, x]) => setTimeout(() => konfeti(w * x, h * 0.62, 26, 260), t));
    jadwal.push(setTimeout(onSelesai, kurangiGerak() ? 0 : LAMA));
    return () => jadwal.forEach(clearTimeout);
  }, [konfeti, onSelesai]);

  if (kurangiGerak()) return null;
  return (
    <div className="tk-encore-layar" aria-hidden="true">
      {SOROT.map(([x, r, s]) => (
        <i key={x} className="tk-encore-sorot" style={{ '--x': x, '--r': r, '--s': s } as CSSProperties} />
      ))}
      <div className="tk-encore-teks">
        {[...'ENCORE'].map((c, i) => <span key={i} style={{ '--i': i } as CSSProperties}>{c}</span>)}
      </div>
      <p className="tk-encore-sub">Sampai jumpa di hari bahagia kami!</p>
    </div>
  );
}
