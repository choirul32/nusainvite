'use client';

import { useMemo, useState, type ReactNode } from 'react';
import { getar } from '../popup-jawa/gerak';
import { suara } from './bunyi';
import { Rasi } from './hiasan';
import { jaring } from './rasi';

/** Potret di balik beling bersudut. Diketuk, bintang di sekelilingnya tersambung dengan cara lain. */
export default function Potret({ nama, mulai, children }: { nama: string; mulai: number; children: ReactNode }) {
  const [k, setK] = useState(0);
  const g = useMemo(() => jaring(mulai * 5 + k + 1, 125), [mulai, k]);
  return (
    <button type="button" className={`rk-potret rk-bentuk-${mulai % 2}`} aria-label={`Susun ulang bintang di sekitar potret ${nama}`} onClick={() => { setK((v) => v + 1); suara.mekar(); getar(10); }}>
      <span key={k} className="rk-jaring"><Rasi g={g} r={3.6} kotak="-24 -24 148 173" /></span>
      <span className="rk-beling">{children}</span>
    </button>
  );
}
