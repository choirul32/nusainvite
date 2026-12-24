'use client';

import { useRef, type ReactNode } from 'react';
import { sembur } from '../laris/sembur';
import { getar } from '../popup-jawa/gerak';
import { SEMBUR } from './aset';
import { petikan } from './bunyi';
import Gulung from './gulung';
import { Sobekan } from './sobekan';

/** Foto di balik tiga lapis kertas yang koyak. Lembar penutupnya tergulung saat terlihat; diketuk, bunganya berhamburan. */
export default function Potret({ nama, ke, children }: { nama: string; ke: number; children: ReactNode }) {
  const el = useRef<HTMLDivElement>(null);
  return (
    <div ref={el} className="db-potret">
      <Gulung kode={ke ? 'klematis' : 'iris'} arah={ke ? 'kiri' : 'kanan'}><span className="db-foto">{children}</span></Gulung>
      <Sobekan lapis={ke ? [['bakung', 18], ['bugenvil', 34], ['soka', 48]] : [['kenanga', 18], ['cempaka', 34], ['peoni', 48]]} benih={5 + ke * 40} />
      <button type="button" aria-label={`Taburi bunga di foto ${nama}`} onClick={() => { petikan(ke + 2); getar(10); sembur(el.current, SEMBUR, { x: 50, y: 42, n: 18, jauh: 160 }); }} />
    </div>
  );
}
