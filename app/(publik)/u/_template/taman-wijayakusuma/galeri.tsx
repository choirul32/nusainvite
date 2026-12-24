'use client';
/* eslint-disable @next/next/no-img-element */

import { useState, type CSSProperties } from 'react';
import GaleriBesar from '../adat/galeri-besar';
import type { FotoGaleri } from '../popup-jawa/tipe';
import { LAMPION } from './aset';
import { denting, suara } from './bunyi';

/** Foto di dalam lampion. Lampion yang diketuk menyala dan fotonya terlihat; diketuk lagi, fotonya membesar. */
export default function Galeri({ foto }: { foto: FotoGaleri[] }) {
  const [nyala, setNyala] = useState<number[]>([0]);
  const [besar, setBesar] = useState<number | null>(null);
  const semua = nyala.length >= foto.length;
  return (
    <>
      <ul className="tw-lampion">
        {foto.map((f, i) => {
          const hidup = nyala.includes(i);
          return (
            <li key={i} className={hidup ? 'tw-nyala' : ''} style={{ '--i': i } as CSSProperties}>
              <button type="button" aria-label={hidup ? `Perbesar: ${f.alt}` : `Nyalakan lampion foto ${i + 1}`} onClick={() => { if (hidup) setBesar(i); else { setNyala((n) => [...n, i]); denting(i); suara.tumbuh(i); } }}>
                <img src={LAMPION.src} alt="" width={LAMPION.w} height={LAMPION.h} loading="lazy" draggable={false} />
                <span><img src={f.src} alt={hidup ? f.alt : ''} loading="lazy" draggable={false} /></span>
              </button>
            </li>
          );
        })}
      </ul>
      <p className="tm-ket">{semua ? 'Ketuk lampion untuk memperbesar fotonya.' : 'Ketuk lampion yang gelap untuk menyalakannya.'}</p>
      {semua ? null : <div className="ad-baris"><button className="ad-tombol" type="button" onClick={() => { setNyala(foto.map((_, i) => i)); suara.mekar(); }}>Nyalakan semuanya</button></div>}
      <GaleriBesar foto={foto} ke={besar} onKe={setBesar} />
    </>
  );
}
