'use client';
/* eslint-disable @next/next/no-img-element */

import { useRef, useState, type CSSProperties } from 'react';
import IsianUcapan, { BacaDoa } from '../adat/isian-ucapan';
import { useUcapan } from '../adat/pakai-ucapan';
import { sembur } from '../laris/sembur';
import { getar, kurangiGerak } from '../popup-jawa/gerak';
import type { DataUcapan } from '../popup-jawa/tipe';
import { BUNGA_DOA, DOA, SEMBUR } from './aset';
import { denting, petik, tetes } from './bunyi';

const MUAT = BUNGA_DOA.length;

/** Satu kain bersama: tiap doa mewarnai satu bunga. Bila kedelapan bunganya terisi, seluruh kain ikut berwarna. */
export default function Ucapan({ d }: { d: DataUcapan }) {
  const kain = useRef<HTMLDivElement>(null);
  const [halaman, setHalaman] = useState(0);
  const u = useUcapan(d, 'Terima kasih. Doa Anda sudah mewarnai kain kami.', () => {
    setHalaman(0); tetes(2); setTimeout(() => denting(2), 700); getar([8, 40, 14]);
    kain.current?.scrollIntoView({ behavior: kurangiGerak() ? 'auto' : 'smooth', block: 'center' });
    setTimeout(() => sembur(kain.current, SEMBUR, { x: BUNGA_DOA[0][0] * 100, y: BUNGA_DOA[0][1] * 100, n: 14, jauh: 110 }), 650);
  });
  const banyak = Math.max(1, Math.ceil(u.semua.length / MUAT));
  const h = halaman % banyak;
  const tampil = u.semua.slice(h * MUAT, (h + 1) * MUAT);
  const ke = Math.max(0, tampil.findIndex((x) => x.id === u.aktif?.id));
  const baca = (id: string, i: number) => { u.setPilih(id); petik(i); getar(6); };
  const ganti = () => { const x = u.semua[((h + 1) % banyak) * MUAT]; setHalaman(h + 1); if (x) baca(x.id, 2); };
  return (
    <>
      <div ref={kain} className={`bb-kain-doa tm-tanpa-ketuk${tampil.length >= MUAT ? ' bb-penuh' : ''}`}>
        <img src={DOA.g.src} alt="" width={DOA.g.w} height={DOA.g.h} loading="lazy" draggable={false} />
        <img className="bb-doa-warna" src={DOA.k.src} alt="" width={DOA.k.w} height={DOA.k.h} loading="lazy" draggable={false} />
        <ul>
          {tampil.map((x, i) => (
            <li key={x.id} style={{ '--x': BUNGA_DOA[i][0], '--y': BUNGA_DOA[i][1], '--i': i } as CSSProperties}>
              <button type="button" aria-pressed={i === ke} aria-label={`Baca doa dari ${x.nama}`} onClick={() => baca(x.id, i)}><i aria-hidden="true" /><span>{x.nama}</span></button>
            </li>
          ))}
        </ul>
      </div>
      <div className="bb-mori bb-pink bb-doa"><BacaDoa u={{ ...u, aktif: tampil[ke] ?? null }} /></div>
      {banyak > 1 ? <div className="ad-baris"><button className="ad-tombol bb-terang" type="button" onClick={ganti}>Doa berikutnya ({h + 1} dari {banyak})</button></div> : null}
      <div className="bb-mori bb-kuning"><IsianUcapan u={u} tombol="Warnai satu bunga" /></div>
    </>
  );
}
