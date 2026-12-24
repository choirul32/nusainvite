'use client';

import { useState, type CSSProperties } from 'react';
import IsianUcapan, { BacaDoa } from '../adat/isian-ucapan';
import { useUcapan } from '../adat/pakai-ucapan';
import type { DataUcapan } from '../popup-jawa/tipe';
import { SAMPING } from './aset';
import { bunyiKertas, bunyiMekar } from './bunyi';

/* Tiap ucapan menjadi satu payung kecil yang melayang. Letaknya tetap menurut urutan, supaya payung
   tidak melompat setiap kali daftar bertambah di belakang. */

const AWAL = 9;
/* Kiri (%), atas (px), besar. */
const LETAK: [number, number, number][] = [[18, 62, 1], [50, 10, 0.86], [82, 70, 1], [32, 172, 0.86], [69, 182, 0.92], [15, 288, 0.9], [51, 292, 1], [85, 296, 0.86], [34, 408, 0.9]];
const RONA = [0, 0, 145, 210, 300];

export default function Ucapan({ d }: { d: DataUcapan }) {
  const u = useUcapan(d, 'Hatur nuhun. Doa Anda kini melayang bersama payung yang lain.', () => bunyiMekar());
  const [halaman, setHalaman] = useState(0);
  const jumlah = Math.max(1, Math.ceil(u.semua.length / AWAL));
  const tampil = u.semua.slice((halaman % jumlah) * AWAL, (halaman % jumlah) * AWAL + AWAL);
  const aktif = u.aktif ?? u.semua[0];
  return (
    <>
      {tampil.length > 0 ? (
        <ul className="pg-langit" style={{ height: LETAK[tampil.length - 1][1] + 132 }}>
          {tampil.map((x, i) => {
            const [kiri, atas, besar] = LETAK[i];
            const g = SAMPING[i % 2];
            return (
              <li key={x.id} style={{ '--kiri': `${kiri}%`, '--atas': `${atas}px`, '--besar': besar, '--rona': `${RONA[(i * 2 + 1) % 5]}deg`, '--i': i } as CSSProperties}>
                <button type="button" aria-pressed={x.id === aktif?.id} aria-label={`Baca doa dari ${x.nama}`} onClick={() => { u.setPilih(x.id); bunyiKertas(); }}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={g.src} alt="" width={g.w} height={g.h} loading="lazy" draggable={false} />
                  <span>{x.nama}</span>
                </button>
              </li>
            );
          })}
        </ul>
      ) : null}
      <div className="pg-kartu"><BacaDoa u={u} /></div>
      {jumlah > 1 ? <button className="ad-tombol pg-lagi" type="button" onClick={() => setHalaman((h) => (h + 1) % jumlah)}>Payung berikutnya</button> : null}
      <IsianUcapan u={u} tombol="Terbangkan doa" />
    </>
  );
}
