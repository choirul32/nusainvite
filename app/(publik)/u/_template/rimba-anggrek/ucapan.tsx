'use client';
/* eslint-disable @next/next/no-img-element */

import { useState, type CSSProperties } from 'react';
import IsianUcapan, { BacaDoa } from '../adat/isian-ucapan';
import { useUcapan } from '../adat/pakai-ucapan';
import type { DataUcapan } from '../popup-jawa/tipe';
import { DAUN, KUPU } from './aset';
import { suara } from './bunyi';

/* Tiap ucapan dibawa seekor kupu-kupu yang hinggap di sulur. Diketuk, sayapnya membuka lebar. */
const MUAT = 6;

export default function Ucapan({ d }: { d: DataUcapan }) {
  const [halaman, setHalaman] = useState(0);
  const u = useUcapan(d, 'Terima kasih. Doa Anda kini dibawa seekor kupu-kupu.', () => { setHalaman(0); suara.mekar(); });
  const banyak = Math.max(1, Math.ceil(u.semua.length / MUAT));
  const tampil = u.semua.slice((halaman % banyak) * MUAT, (halaman % banyak) * MUAT + MUAT);
  const aktif = u.aktif ?? tampil[0];
  return (
    <>
      <ul key={halaman} className="ra-sulur">
        {tampil.map((x, i) => (
          <li key={x.id} style={{ '--i': i, '--dari': i % 2 ? 1 : -1 } as CSSProperties}>
            <button type="button" aria-pressed={x.id === aktif?.id} aria-label={`Baca doa dari ${x.nama}`} onClick={() => { u.setPilih(x.id); suara.tumbuh(i + 1); }}>
              <img className="ra-pakis" src={DAUN.src} alt="" loading="lazy" draggable={false} />
              <i style={{ aspectRatio: KUPU[i % 4].w / KUPU[i % 4].h }}><img src={KUPU[i % 4].src} alt="" loading="lazy" draggable={false} /></i><span>{x.nama}</span>
            </button>
          </li>
        ))}
      </ul>
      {u.semua.length > 1 ? <p className="tm-ket">Ketuk kupu-kupu untuk membaca doa yang dibawanya.</p> : null}
      <div className="ra-surat"><BacaDoa u={u} /></div>
      {banyak > 1 ? <button className="ad-tombol tm-lagi" type="button" onClick={() => setHalaman((h) => h + 1)}>Kupu-kupu berikutnya</button> : null}
      <IsianUcapan u={u} tombol="Terbangkan doa" />
    </>
  );
}
