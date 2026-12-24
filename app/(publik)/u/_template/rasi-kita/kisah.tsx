'use client';

import { useRef } from 'react';
import { useGulir } from '../laris/gulir';
import type { DataKisah } from '../popup-jawa/tipe';
import { Rasi } from './hiasan';
import { KISAH } from './rasi';

const gambar = (p: number, el: HTMLElement) => el.style.setProperty('--p', Math.max(0, Math.min(1, (p - 0.16) * 2.7)).toFixed(3));

function Momen({ k, i }: { k: DataKisah; i: number }) {
  const el = useRef<HTMLLIElement>(null);
  useGulir(el, gambar);
  return (
    <li ref={el}>
      <Rasi g={KISAH[i % KISAH.length]} r={4.6} kotak="-10 -10 120 120" />
      <div>
        {k.tahun ? <p className="rk-tahun">{k.tahun}</p> : null}
        <h3>{k.judul}</h3>
        {k.teks ? <p>{k.teks}</p> : null}
      </div>
    </li>
  );
}

/** Tiap momen satu rasi yang garisnya tersambung mengikuti guliran. */
export default function Kisah({ kisah }: { kisah: DataKisah[] }) {
  return <ol className="rk-kisah">{kisah.map((k, i) => <Momen key={i} k={k} i={i} />)}</ol>;
}
