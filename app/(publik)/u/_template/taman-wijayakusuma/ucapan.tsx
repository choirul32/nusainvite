'use client';
/* eslint-disable @next/next/no-img-element */

import { useState, type CSSProperties } from 'react';
import IsianUcapan, { BacaDoa } from '../adat/isian-ucapan';
import { useUcapan } from '../adat/pakai-ucapan';
import type { DataUcapan } from '../popup-jawa/tipe';
import { REMBULAN, WIJAYA } from './aset';
import { denting, suara } from './bunyi';

/* Rasi doa: tiap ucapan sekuntum bunga malam di langit, dihubungkan garis seperti rasi bintang. */
const MUAT = 9;
const LETAK = [[14, 16], [40, 8], [68, 18], [88, 36], [62, 46], [32, 38], [12, 62], [44, 74], [80, 78]];

export default function Ucapan({ d }: { d: DataUcapan }) {
  const [halaman, setHalaman] = useState(0);
  const u = useUcapan(d, 'Terima kasih. Doa Anda kini bersinar di rasi kami.', () => { setHalaman(0); suara.mekar(); });
  const banyak = Math.max(1, Math.ceil(u.semua.length / MUAT));
  const tampil = u.semua.slice((halaman % banyak) * MUAT, (halaman % banyak) * MUAT + MUAT);
  const aktif = u.aktif ?? tampil[0];
  return (
    <>
      <div key={halaman} className="tw-rasi">
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d={`M${LETAK.slice(0, tampil.length).map((p) => p.join(' ')).join('L')}`} fill="none" stroke="#aebcf0" strokeWidth="1.5" strokeDasharray="1" pathLength={1} vectorEffect="non-scaling-stroke" /></svg>
        <ul>
          {tampil.map((x, i) => (
            <li key={x.id} style={{ left: `${LETAK[i][0]}%`, top: `${LETAK[i][1]}%`, '--i': i } as CSSProperties}>
              <button type="button" aria-pressed={x.id === aktif?.id} aria-label={`Baca doa dari ${x.nama}`} onClick={() => { u.setPilih(x.id); denting(i); suara.tumbuh(i); }}><img src={(i % 3 === 1 ? WIJAYA : REMBULAN).src} alt="" loading="lazy" draggable={false} /></button>
            </li>
          ))}
        </ul>
      </div>
      {u.semua.length > 1 ? <p className="tm-ket">Ketuk bunga malam untuk membaca doanya.</p> : null}
      <div className="tw-surat"><BacaDoa u={u} /></div>
      {banyak > 1 ? <button className="ad-tombol tm-lagi" type="button" onClick={() => setHalaman((h) => h + 1)}>Rasi berikutnya</button> : null}
      <IsianUcapan u={u} tombol="Nyalakan doa" />
    </>
  );
}
