'use client';

import { useState, type CSSProperties } from 'react';
import IsianUcapan, { BacaDoa } from '../adat/isian-ucapan';
import { useUcapan } from '../adat/pakai-ucapan';
import type { DataUcapan } from '../popup-jawa/tipe';
import { bunyiKibar } from './bunyi';

/* Tiap ucapan sehelai umbul-umbul di tali kapal. Diketuk, kainnya terangkat dan doanya terbaca. */
const MUAT = 9;
const SEBARIS = 3;

export default function Ucapan({ d }: { d: DataUcapan }) {
  const [halaman, setHalaman] = useState(0);
  const u = useUcapan(d, 'Terima kasih. Doa Anda kini berkibar di tali kapal kami.', () => { setHalaman(0); bunyiKibar(5); });
  const banyak = Math.max(1, Math.ceil(u.semua.length / MUAT));
  const tampil = u.semua.slice((halaman % banyak) * MUAT, (halaman % banyak) * MUAT + MUAT);
  const baris = Array.from({ length: Math.ceil(tampil.length / SEBARIS) }, (_, i) => tampil.slice(i * SEBARIS, i * SEBARIS + SEBARIS));
  const aktif = u.aktif ?? tampil[0];
  return (
    <>
      <div className="pn-umbul">
        {baris.map((b, j) => (
          <div key={`${halaman}-${j}`} className="pn-temali">
            <svg viewBox="0 0 360 40" preserveAspectRatio="none" aria-hidden="true"><path d="M0 4Q180 46 360 4" fill="none" stroke="currentColor" strokeWidth="2.4" vectorEffect="non-scaling-stroke" /></svg>
            <ul>
              {b.map((x, i) => (
                <li key={x.id} style={{ '--i': j * SEBARIS + i, '--k': i } as CSSProperties}>
                  <button type="button" aria-pressed={x.id === aktif?.id} aria-label={`Baca doa dari ${x.nama}`} onClick={() => { u.setPilih(x.id); bunyiKibar(j * SEBARIS + i); }}><span>{x.nama}</span></button>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      {u.semua.length > 1 ? <p className="pn-petunjuk">Ketuk umbul-umbul untuk membaca doanya.</p> : null}
      <div className="pn-kartu"><BacaDoa u={u} /></div>
      {banyak > 1 ? <button className="ad-tombol pn-lagi" type="button" onClick={() => setHalaman((h) => h + 1)}>Umbul-umbul berikutnya</button> : null}
      <IsianUcapan u={u} tombol="Kibarkan doa" />
    </>
  );
}
