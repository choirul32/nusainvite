'use client';
/* eslint-disable @next/next/no-img-element */

import { useEffect, useRef, useState } from 'react';
import { TOKOH } from './aset';
import { kejutan, meong, suara, terompet, uhu } from './bunyi';
import { sembur } from './sembur';

export type Siapa = keyof typeof TOKOH;
const LAKU: Record<Siapa, { label: string; bunyi: () => void; x: number; y: number; n: number }> = {
  gulali: { label: 'Penjual gulali', bunyi: suara.mekar, x: 50, y: 10, n: 9 },
  pesulap: { label: 'Pesulap', bunyi: kejutan, x: 50, y: 14, n: 20 },
  trompet: { label: 'Pemain trompet', bunyi: terompet, x: 82, y: 12, n: 10 },
  anak: { label: 'Anak dengan balon', bunyi: suara.mekar, x: 50, y: 40, n: 8 },
  kucing: { label: 'Kucing penjaga loket', bunyi: meong, x: 50, y: 30, n: 6 },
  burung: { label: 'Burung hantu', bunyi: uhu, x: 50, y: 40, n: 8 },
};

/** Tokoh dua pose. Diketuk, ia bereaksi lalu kembali diam. */
export default function Tokoh({ siapa, kelas = '' }: { siapa: Siapa; kelas?: string }) {
  const kotak = useRef<HTMLButtonElement>(null);
  const jam = useRef<ReturnType<typeof setTimeout>>(undefined);
  const [aksi, setAksi] = useState(false);
  useEffect(() => () => clearTimeout(jam.current), []);
  const { src, w, h } = TOKOH[siapa];
  const l = LAKU[siapa];
  return (
    <button
      ref={kotak} type="button" className={`pm-tokoh pm-${siapa} ${kelas}${aksi ? ' pm-aksi' : ''}`} style={{ aspectRatio: `${w / 2} / ${h}` }} aria-label={`Sapa ${l.label.toLowerCase()}`}
      onClick={() => { setAksi(true); l.bunyi(); sembur(kotak.current, l.x, l.y, l.n); clearTimeout(jam.current); jam.current = setTimeout(() => setAksi(false), 1700); }}
    >
      <span><img src={src} alt="" width={w} height={h} loading="lazy" draggable={false} /></span>
    </button>
  );
}
