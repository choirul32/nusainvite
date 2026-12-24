'use client';
/* eslint-disable @next/next/no-img-element */

import { useState, type CSSProperties } from 'react';
import IsianUcapan, { BacaDoa } from '../adat/isian-ucapan';
import { useUcapan } from '../adat/pakai-ucapan';
import type { DataUcapan } from '../popup-jawa/tipe';
import { BENIH, DANDELION } from './aset';
import { suara, tiupan } from './bunyi';

/* Dandelion doa: tiap ucapan sebutir benih yang terbang dari bunganya. Ditiup, benih terbang lagi. */
const MUAT = 8;
const LETAK = [[57, 24], [85, 30], [44, 1], [78, 3], [60, 48], [86, 56], [14, 6], [64, 72]];

export default function Ucapan({ d }: { d: DataUcapan }) {
  const [tiup, setTiup] = useState(0);
  const u = useUcapan(d, 'Terima kasih. Doa Anda kini terbang di ladang kami.', () => { setTiup(0); suara.mekar(); });
  const banyak = Math.max(1, Math.ceil(u.semua.length / MUAT));
  const hal = tiup % banyak;
  const tampil = u.semua.slice(hal * MUAT, hal * MUAT + MUAT);
  const aktif = u.aktif ?? tampil[0];
  return (
    <>
      <div className="lm-dandelion">
        <img key={`d${tiup}`} src={DANDELION.src} alt="" width={DANDELION.w} height={DANDELION.h} loading="lazy" draggable={false} />
        <ul key={tiup}>
          {tampil.map((x, i) => (
            <li key={x.id} style={{ left: `${LETAK[i][0]}%`, top: `${LETAK[i][1]}%`, '--i': i, '--x0': `${(16 - LETAK[i][0]) * 3.4}px`, '--y0': `${(52 - LETAK[i][1]) * 3.6}px` } as CSSProperties}>
              <button type="button" aria-pressed={x.id === aktif?.id} aria-label={`Baca doa dari ${x.nama}`} onClick={() => { u.setPilih(x.id); suara.tumbuh(i); }}><img src={BENIH.src} alt="" loading="lazy" draggable={false} /><span>{x.nama}</span></button>
            </li>
          ))}
        </ul>
        <button className="ad-tombol lm-tiup" type="button" onClick={() => { tiupan(); setTiup((n) => n + 1); }}>Tiup</button>
      </div>
      <div className="lm-surat"><BacaDoa u={u} /></div>
      <IsianUcapan u={u} tombol="Terbangkan doa" />
    </>
  );
}
