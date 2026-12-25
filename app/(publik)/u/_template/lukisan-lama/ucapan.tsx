'use client';
/* eslint-disable @next/next/no-img-element */

import { useRef, useState, type CSSProperties } from 'react';
import IsianUcapan, { BacaDoa } from '../adat/isian-ucapan';
import { useUcapan } from '../adat/pakai-ucapan';
import { sembur } from '../laris/sembur';
import { getar, kurangiGerak } from '../popup-jawa/gerak';
import type { DataUcapan } from '../popup-jawa/tipe';
import { KELOPAK_DOA, KEPIK, SEMBUR } from './aset';
import { denting, petikan, tetes } from './bunyi';
import { Kupu } from './hiasan';

const MUAT = 8;
/** Putaran tiap kelopak supaya tidak seragam. */
const PUTAR = [-14, 22, 8, -26, 168, -8, 32, 150];

/** Tiap doa sehelai kelopak bernama yang jatuh ke kain di meja pemulih. */
export default function Ucapan({ d }: { d: DataUcapan }) {
  const meja = useRef<HTMLDivElement>(null);
  const [halaman, setHalaman] = useState(0);
  const [baru, setBaru] = useState<string | null>(null);
  const u = useUcapan(d, 'Terima kasih. Kelopak doa Anda sudah jatuh di meja kami.', (id) => {
    setHalaman(0); setBaru(id); setTimeout(() => denting(2), 1100); getar([8, 40, 14]);
    meja.current?.scrollIntoView({ behavior: kurangiGerak() ? 'auto' : 'smooth', block: 'center' });
    setTimeout(() => sembur(meja.current, SEMBUR, { x: 25, y: 14, n: 14, jauh: 110 }), 1200);
  });
  const banyak = Math.max(1, Math.ceil(u.semua.length / MUAT));
  const h = halaman % banyak;
  const tampil = u.semua.slice(h * MUAT, (h + 1) * MUAT);
  const ke = Math.max(0, tampil.findIndex((x) => x.id === u.aktif?.id));
  const baca = (id: string, i: number) => { u.setPilih(id); petikan(i); getar(6); };
  const ganti = () => { const x = u.semua[((h + 1) % banyak) * MUAT]; setHalaman(h + 1); tetes(); if (x) baca(x.id, 2); };
  return (
    <>
      <div ref={meja} className="ll-meja tm-tanpa-ketuk">
        <ul key={h}>
          {tampil.map((x, i) => {
            /* Warnanya mengikuti urutan dari belakang, supaya doa lama tidak berganti kelopak saat ada doa baru. */
            const n = u.semua.length - 1 - (h * MUAT + i); const g = KELOPAK_DOA[n % 4];
            return (
              <li key={x.id} className={x.id === baru ? 'll-baru' : undefined} style={{ '--i': i, '--r': `${PUTAR[n % 8]}deg` } as CSSProperties}>
                <button type="button" aria-pressed={i === ke} aria-label={`Baca doa dari ${x.nama}`} onClick={() => baca(x.id, i)}><span className="ll-helai" aria-hidden="true"><img src={g.src} alt="" width={g.w} height={g.h} loading="lazy" draggable={false} /></span><b>{x.nama}</b></button>
              </li>
            );
          })}
        </ul>
        {tampil.length === 0 ? <p>Meja ini menunggu kelopak pertama.</p> : null}
        <img className="ll-kepik" src={KEPIK.src} alt="" width={KEPIK.w} height={KEPIK.h} loading="lazy" draggable={false} />
        <Kupu jenis="putih" gaya={{ right: '-3%', top: '-22px', '--dari': '40vw', '--r': '24deg' }} />
      </div>
      <div className="ll-label ll-doa"><div className="ll-isi"><BacaDoa u={{ ...u, aktif: tampil[ke] ?? null }} /></div></div>
      {banyak > 1 ? <div className="ad-baris"><button className="ad-tombol" type="button" onClick={ganti}>Kelopak berikutnya ({h + 1} dari {banyak})</button></div> : null}
      <div className="ll-label"><div className="ll-isi"><IsianUcapan u={u} tombol="Jatuhkan kelopak" /></div></div>
    </>
  );
}
