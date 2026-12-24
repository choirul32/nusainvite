'use client';
/* eslint-disable @next/next/no-img-element */

import { useRef, useState } from 'react';
import IsianUcapan, { BacaDoa } from '../adat/isian-ucapan';
import { useUcapan } from '../adat/pakai-ucapan';
import { getar, kurangiGerak } from '../popup-jawa/gerak';
import type { DataUcapan } from '../popup-jawa/tipe';
import { MUTIARA } from './aset';
import { mutiara } from './bunyi';

const MUAT = 6;

/** Tiap doa sepucuk amplop bersegel mutiara. Amplop yang dibuka, isinya terbaca di kartu di bawahnya. */
export default function Ucapan({ d }: { d: DataUcapan }) {
  const daftar = useRef<HTMLUListElement>(null);
  const [halaman, setHalaman] = useState(0);
  const u = useUcapan(d, 'Terima kasih. Doa Anda kami simpan bersama yang lain.', () => { setHalaman(0); mutiara(2); daftar.current?.scrollIntoView({ behavior: kurangiGerak() ? 'auto' : 'smooth', block: 'center' }); });
  const banyak = Math.max(1, Math.ceil(u.semua.length / MUAT));
  const tampil = u.semua.slice((halaman % banyak) * MUAT, (halaman % banyak) * MUAT + MUAT);
  const aktif = u.aktif?.id ?? u.semua[0]?.id;
  return (
    <>
      {tampil.length ? (
        <ul ref={daftar} className="ks-amplop">
          {tampil.map((x, i) => (
            <li key={x.id}>
              <button type="button" aria-pressed={x.id === aktif} aria-label={`Baca doa dari ${x.nama}`} onClick={() => { u.setPilih(x.id); mutiara(i); getar(8); }}>
                <i className="ks-surat" /><i className="ks-badan" /><i className="ks-tutup" />
                <b className="ks-segel"><img src={MUTIARA.src} alt="" width={MUTIARA.w} height={MUTIARA.h} loading="lazy" draggable={false} /></b>
                <span>{x.nama}</span>
              </button>
            </li>
          ))}
        </ul>
      ) : null}
      <div className="ks-kartu ks-baca"><BacaDoa u={u} /></div>
      {banyak > 1 ? <div className="ad-baris ks-tengahkan"><button className="ad-tombol" type="button" onClick={() => { const h = (halaman + 1) % banyak; setHalaman(h); u.setPilih(u.semua[h * MUAT]?.id ?? null); mutiara(4); }}>Amplop berikutnya</button></div> : null}
      <IsianUcapan u={u} tombol="Segel dan kirim" />
    </>
  );
}
