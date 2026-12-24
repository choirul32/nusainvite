'use client';

import { useCallback, useRef, type ReactNode } from 'react';
import { sembur } from '../laris/sembur';
import { getar } from '../popup-jawa/gerak';
import { SEMBUR } from './aset';
import { alir, denting } from './bunyi';
import { useCetak, type Cetakan } from './cetak';
import { jejak, lukisCelah, lukisKeping, lukisTebal, muatMotif, type Isi } from './glasir';
import { kotakPatah } from './panel';
import { acak, garisLewat, panjangGaris, pecahkan, potongJalur, type Titik } from './retak';

const MOTIF: Isi[][] = [['sulur', 'kisi', 'koral', 'bambu', 'ombak', 'awan'], ['koral', 'ombak', 'sulur', 'awan', 'kisi', 'bambu']];
const JENDELA: Titik[][] = [[[0.11, 0.17], [0.46, 0.08], [0.9, 0.15], [0.83, 0.56], [0.91, 0.86], [0.37, 0.91], [0.14, 0.84], [0.19, 0.5]], [[0.1, 0.12], [0.63, 0.09], [0.89, 0.19], [0.86, 0.47], [0.9, 0.9], [0.55, 0.86], [0.12, 0.91], [0.17, 0.61]]];

/** Foto di tengah keping-keping yang disambung emas. Diketuk, emasnya mengalir lagi. */
export default function Potret({ children, nama, mulai }: { children: ReactNode; nama: string; mulai: number }) {
  const el = useRef<HTMLDivElement>(null);
  const siapkan = useCallback(async (l: number, t: number): Promise<Cetakan> => {
    const isi = MOTIF[mulai % 2];
    const m = await muatMotif(isi);
    const r = acak(mulai + 5);
    const awal = kotakPatah(l, t, 12, 16, r, 11);
    const p = pecahkan({ w: l, h: t, n: 13, benih: mulai * 3 + 4, pusat: [0.5, 0.45], awal });
    const luar = pecahkan({ w: l, h: t, n: 0, benih: mulai * 3 + 4, awal }).keping[0];
    const lubang = garisLewat(JENDELA[mulai % 2].map(([x, y]) => [x * l, y * t]), mulai + 1, true);
    const jalur = potongJalur(p.jalur, lubang);
    jalur.push({ t: lubang, mulai: p.total * 0.35, panjang: panjangGaris(lubang) });
    return {
      jalur, total: Math.max(...jalur.map((j) => j.mulai + j.panjang)), emas: { lebar: 6.5, w: l, h: t },
      dasar: (c) => {
        c.save(); c.shadowColor = 'rgba(12,20,50,.5)'; c.shadowBlur = 20; c.shadowOffsetY = 15; jejak(c, luar.p); c.fillStyle = '#8f8676'; c.fill(); c.restore();
        lukisTebal(c, luar, 8);
        p.keping.forEach((k, i) => lukisKeping(c, k, { isi: isi[i % isi.length], motif: m, i, lebar: 250 }));
        c.save(); c.globalCompositeOperation = 'destination-out'; jejak(c, lubang); c.fill(); c.restore();
        /* Bayangan tebal keping jatuh di atas foto. */
        c.save(); jejak(c, lubang); c.clip(); c.shadowColor = 'rgba(8,14,40,.6)'; c.shadowBlur = 16; c.shadowOffsetX = 5; c.shadowOffsetY = 9; c.lineWidth = 8; jejak(c, lubang); c.strokeStyle = '#5a5446'; c.stroke(); c.restore();
        lukisCelah(c, jalur);
      },
    };
  }, [mulai]);
  const { alirkan } = useCetak(el, siapkan, { lama: 1700 });
  const ketuk = () => { alirkan(); denting(mulai * 2); alir(); getar(10); sembur(el.current, SEMBUR, { x: 50, y: 42, n: 14, jauh: 150 }); };
  return (
    <div ref={el} className="re-potret" style={{ rotate: mulai % 2 ? '1.6deg' : '-1.4deg' }}>
      <span className="re-foto">{children}</span>
      <button type="button" aria-label={`Alirkan emas di bingkai ${nama}`} onClick={ketuk} />
    </div>
  );
}
