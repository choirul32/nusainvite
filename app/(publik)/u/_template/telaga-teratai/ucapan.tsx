'use client';
/* eslint-disable @next/next/no-img-element */

import { useState, type CSSProperties } from 'react';
import IsianUcapan, { BacaDoa } from '../adat/isian-ucapan';
import { useUcapan } from '../adat/pakai-ucapan';
import type { DataUcapan } from '../popup-jawa/tipe';
import { DAUN, KUNCUP, PUTIH, TERATAI } from './aset';
import { suara, tetes } from './bunyi';

/* Kolam doa: tiap ucapan sekuncup teratai. Diketuk, kuncupnya mekar dan doanya terbaca. */
const MUAT = 9;
const LETAK = [[50, 50], [22, 34], [77, 30], [24, 68], [78, 66], [50, 22], [50, 80], [9, 52], [91, 48]];

export default function Ucapan({ d }: { d: DataUcapan }) {
  const [halaman, setHalaman] = useState(0);
  const u = useUcapan(d, 'Terima kasih. Doa Anda kini mekar di kolam kami.', () => { setHalaman(0); suara.mekar(); });
  const banyak = Math.max(1, Math.ceil(u.semua.length / MUAT));
  const tampil = u.semua.slice((halaman % banyak) * MUAT, (halaman % banyak) * MUAT + MUAT);
  const aktif = u.aktif ?? tampil[0];
  return (
    <>
      <ul key={halaman} className="tt-kolam">
        {tampil.map((x, i) => (
          <li key={x.id} style={{ left: `${LETAK[i][0]}%`, top: `${LETAK[i][1]}%`, '--i': i } as CSSProperties}>
            <button type="button" aria-pressed={x.id === aktif?.id} aria-label={`Baca doa dari ${x.nama}`} onClick={() => { u.setPilih(x.id); tetes(i); suara.tumbuh(i); }}>
              <img src={DAUN.src} alt="" loading="lazy" draggable={false} /><img src={KUNCUP.src} alt="" loading="lazy" draggable={false} /><img src={(i % 3 === 2 ? PUTIH : TERATAI).src} alt="" loading="lazy" draggable={false} />
            </button>
          </li>
        ))}
      </ul>
      {u.semua.length > 1 ? <p className="tm-ket">Ketuk kuncup teratai untuk membaca doanya.</p> : null}
      <div className="tt-surat"><BacaDoa u={u} /></div>
      {banyak > 1 ? <button className="ad-tombol tm-lagi" type="button" onClick={() => setHalaman((h) => h + 1)}>Teratai berikutnya</button> : null}
      <IsianUcapan u={u} tombol="Mekarkan doa" />
    </>
  );
}
