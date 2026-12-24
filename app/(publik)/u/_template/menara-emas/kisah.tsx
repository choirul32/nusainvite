'use client';
/* eslint-disable @next/next/no-img-element */

import type { DataKisah } from '../popup-jawa/tipe';
import { KAYU } from './aset';
import { Lantai } from './lantai';

/** Tiap momen satu perhentian: lukisan intarsia di balik pintu kecil, disambung tangga kuningan yang patah-patah. */
export default function Kisah({ kisah }: { kisah: DataKisah[] }) {
  return (
    <ol className="me-kisah">
      {kisah.map((k, i) => {
        const g = KAYU[i % KAYU.length];
        return (
          <li key={i} className={`ad-muncul${i % 2 ? ' me-kanan' : ''}`}>
            {i < kisah.length - 1 ? <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">{['M4 0V12H20V31H36V50H52V69H68V88H84V100', 'M4 0V12H20V31H36V50H52V69H68V88H84V100', 'M16 0V4H32V23H48V42H64V61H80V80H96V100'].map((j, x) => <path key={x} pathLength={1} d={j} vectorEffect="non-scaling-stroke" />)}</svg> : null}
            <Lantai pintu="tangga" kelas="me-mini" sunyi><img src={g.src} alt="" width={g.w} height={g.h} loading="lazy" draggable={false} /></Lantai>
            <div><p className="me-tahun">{k.tahun}</p><h3>{k.judul}</h3><p>{k.teks}</p></div>
          </li>
        );
      })}
    </ol>
  );
}
