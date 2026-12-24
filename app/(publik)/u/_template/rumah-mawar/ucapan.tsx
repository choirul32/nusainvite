'use client';
/* eslint-disable @next/next/no-img-element */

import { useState, type CSSProperties } from 'react';
import IsianUcapan, { BacaDoa } from '../adat/isian-ucapan';
import { useUcapan } from '../adat/pakai-ucapan';
import type { DataUcapan } from '../popup-jawa/tipe';
import { BUNGA, DAUN } from './aset';
import { suara } from './bunyi';

/* Buket doa: tiap ucapan setangkai mawar. Diketuk, tangkainya terangkat dan doanya terbaca. */
const MUAT = 12;
/* Letak bunga di kubah buket (persen), dari tengah ke luar. */
const LETAK = [[50, 27], [35, 33], [65, 33], [43, 14], [58, 13], [24, 22], [76, 22], [50, 43], [31, 48], [69, 48], [18, 39], [82, 39]];

export default function Ucapan({ d }: { d: DataUcapan }) {
  const [halaman, setHalaman] = useState(0);
  const u = useUcapan(d, 'Terima kasih. Doa Anda kini setangkai mawar di buket kami.', () => { setHalaman(0); suara.mekar(); });
  const banyak = Math.max(1, Math.ceil(u.semua.length / MUAT));
  const tampil = u.semua.slice((halaman % banyak) * MUAT, (halaman % banyak) * MUAT + MUAT);
  const aktif = u.aktif ?? tampil[0];
  return (
    <>
      <div className="rm-buket">
        <svg viewBox="0 0 360 420" aria-hidden="true">
          {LETAK.slice(0, tampil.length).map(([x, y], i) => <path key={i} d={`M${x * 3.6} ${y * 3.8}Q${180 + (x - 50) * 1.4} 240 ${180 + (x - 50) * 0.7} 400`} fill="none" stroke="#4d6b45" strokeWidth="5" strokeLinecap="round" />)}
          <path d="M92 226Q180 292 268 226L214 404Q180 416 146 404Z" fill="#f6e3da" stroke="#8f4a55" strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M92 226Q150 262 180 330L146 404ZM268 226Q210 262 180 330L214 404Z" fill="#ecc9c4" stroke="#8f4a55" strokeWidth="2" strokeLinejoin="round" />
          <path d="M150 334Q180 346 210 334L207 350Q180 360 153 350Z" fill="#8d2440" /><path d="M180 344Q140 318 134 346 146 366 180 348 220 366 226 344 218 318 180 344Z" fill="#a83250" stroke="#6b1a30" strokeWidth="1.5" />
        </svg>
        {[12, 88, 28, 72, 50].map((x, i) => <img key={x} className="rm-buket-daun" src={DAUN.src} alt="" style={{ left: `${x}%`, top: `${[44, 44, 8, 8, 2][i]}%`, rotate: `${[-60, 60, -24, 24, 0][i]}deg` }} loading="lazy" draggable={false} />)}
        <ul key={halaman}>
          {tampil.map((x, i) => (
            <li key={x.id} style={{ left: `${LETAK[i][0]}%`, top: `${LETAK[i][1]}%`, '--i': i, zIndex: x.id === aktif?.id ? 20 : 12 - i } as CSSProperties}>
              <button type="button" aria-pressed={x.id === aktif?.id} aria-label={`Baca doa dari ${x.nama}`} onClick={() => { u.setPilih(x.id); suara.tumbuh(i); }}><img src={BUNGA[(i * 2 + (i >> 2)) % 4].src} alt="" loading="lazy" draggable={false} /></button>
            </li>
          ))}
        </ul>
      </div>
      {u.semua.length > 1 ? <p className="tm-ket">Ketuk setangkai mawar untuk membaca doanya.</p> : null}
      <div className="rm-surat"><BacaDoa u={u} /></div>
      {banyak > 1 ? <button className="ad-tombol tm-lagi" type="button" onClick={() => setHalaman((h) => h + 1)}>Buket berikutnya</button> : null}
      <IsianUcapan u={u} tombol="Tambahkan ke buket" />
    </>
  );
}
