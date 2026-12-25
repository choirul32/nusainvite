'use client';

import { useRef, type ReactNode } from 'react';
import { sembur } from '../laris/sembur';
import { getar } from '../popup-jawa/gerak';
import { SEMBUR_EMAS } from './aset';
import { denting } from './bunyi';
import Relief from './relief';

/** Foto di relung berbingkai ukiran; daunnya menjalar ke depan foto. Diketuk, serbuk emas berhamburan. */
export default function Potret({ nama, ke, children }: { nama: string; ke: number; children: ReactNode }) {
  const el = useRef<HTMLDivElement>(null);
  return (
    <div ref={el} className="uj-potret">
      <span className="uj-foto">{children}</span>
      <Relief b={{ jenis: 'papan', pita: ke ? 'patran' : 'sulur', kode: ke ? 'emas' : 'kayu', rumpun: ke ? [0, 2] : [1, 3], benih: 5 + ke * 7, l: 26, besar: 1.12, bolong: true, bunga: ke ? 'ketupat' : 'bintang', warna: ke ? ['emas', 'merah', 'kayu'] : ['emas', 'kayu', 'merah'], rupa: { tanah: ke ? 'merah' : 'gelap' } }} />
      <button type="button" aria-label={`Taburi emas di bingkai ${nama}`} onClick={() => { denting(ke); getar(10); sembur(el.current, SEMBUR_EMAS, { x: 50, y: 42, n: 18, jauh: 160 }); }} />
    </div>
  );
}
