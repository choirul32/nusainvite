'use client';

import { useRef, useState, type ReactNode } from 'react';
import { sembur } from '../laris/sembur';
import { getar, kurangiGerak } from '../popup-jawa/gerak';
import type { Titik } from '../retak-emas/retak';
import { SEMBUR } from './aset';
import { sapu, susun } from './bunyi';
import type { Isi } from './kuas';
import { Petak } from './panel';

const ISI: Isi[][] = [['#1d2c4d', 'arsir', '#e2b04a', 'ketupat', 'liku', '#b4512f', 'jalur', '#d69f95', 'daun'], ['daun', '#b4512f', 'segi', '#ecdfc4', 'tulang', '#1d2c4d', 'papan', '#c9912e', 'rumput']];
const JENDELA: Titik[][] = [[[0.13, 0.12], [0.62, 0.08], [0.9, 0.17], [0.86, 0.6], [0.91, 0.88], [0.4, 0.92], [0.1, 0.85], [0.15, 0.46]], [[0.1, 0.16], [0.4, 0.08], [0.88, 0.11], [0.91, 0.52], [0.86, 0.9], [0.55, 0.93], [0.13, 0.88], [0.09, 0.5]]];

/** Foto utuh di bingkai bidang bersudut. Diketuk, bidang bingkainya disusun ulang. */
export default function Potret({ children, nama, mulai }: { children: ReactNode; nama: string; mulai: number }) {
  const el = useRef<HTMLDivElement>(null);
  const [n, setN] = useState(0);
  const ketuk = () => {
    setN(n + 1); susun(); sapu(mulai); getar(10);
    sembur(el.current, SEMBUR, { x: 50, y: 42, n: 16, jauh: 160 });
    if (!kurangiGerak()) el.current?.animate([{ scale: 1 }, { scale: 1.04, offset: 0.35 }, { scale: 1 }], { duration: 620, easing: 'ease-out' });
  };
  return (
    <div ref={el} className="tk-potret" style={{ rotate: mulai % 2 ? '1.6deg' : '-1.4deg' }}>
      <span className="tk-foto">{children}</span>
      <Petak benih={mulai * 5 + 3 + n} n={17} isi={ISI[(mulai + n) % 2]} lubang={JENDELA[mulai % 2]} />
      <button type="button" aria-label={`Susun ulang bingkai ${nama}`} onClick={ketuk} />
    </div>
  );
}
