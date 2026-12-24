'use client';

import { useRef } from 'react';
import { ukur } from '../adat/umum';
import { useGulir } from '../laris/gulir';
import type { DataKisah } from '../popup-jawa/tipe';
import Kertas from './kertas';
import type { NamaPalet, NamaPola } from './resep';

const LEMBAR: [NamaPola, NamaPalet][] = [['aliran', 'toska'], ['zigzag', 'nila'], ['bulu', 'bata'], ['ombak', 'lumut'], ['silang', 'bata'], ['halus', 'toska']];
/** Lembar terangkat dari bak selama melewati sepertiga bawah layar. */
const angkat = (p: number, el: HTMLElement) => { const e = Math.max(0, Math.min(1, (p - 0.14) / 0.3)); el.style.setProperty('--angkat', (e * e * (3 - 2 * e)).toFixed(3)); };

function Momen({ k, i }: { k: DataKisah; i: number }) {
  const ref = useRef<HTMLLIElement>(null);
  useGulir(ref, angkat);
  const [pola, palet] = LEMBAR[i % LEMBAR.length];
  return (
    <li ref={ref}>
      <div className="tp-nampan" aria-hidden="true"><i /><span><Kertas pola={pola} palet={palet} benih={i + 5} besar={0.9} /></span><i className="tp-bibir" /></div>
      <div className="tp-cerita">
        {k.tahun ? <p className="tp-tahun">{k.tahun}</p> : null}
        <h3 style={ukur(k.judul)}>{k.judul}</h3>
        {k.teks ? <p>{k.teks}</p> : null}
      </div>
    </li>
  );
}
/** Tiap momen selembar kertas marmer yang baru diangkat dari air. */
export default function Kisah({ kisah }: { kisah: DataKisah[] }) {
  return <ol className="tp-kisah">{kisah.map((k, i) => <Momen key={i} k={k} i={i} />)}</ol>;
}
