'use client';
/* eslint-disable @next/next/no-img-element */

import { useRef, useState } from 'react';
import KadoDasar from '../adat/kado';
import { sembur } from '../laris/sembur';
import { getar } from '../popup-jawa/gerak';
import type { DataKado } from '../popup-jawa/tipe';
import { KADO, SEMBUR, TANGKAI } from './aset';
import { cap, denting } from './bunyi';

/** Peti kenangan berlapis kertas dinding yang bisa dibuka tutup; rekening dan alamat selalu terbaca di bawahnya. */
export default function Kado({ d }: { d: DataKado }) {
  const el = useRef<HTMLButtonElement>(null);
  const [buka, setBuka] = useState(false);
  const ketuk = () => { setBuka(!buka); cap(2); getar(12); if (!buka) { denting(); sembur(el.current, SEMBUR, { x: 50, y: 46, n: 22, jauh: 180 }); } };
  return (
    <>
      <button ref={el} type="button" className={`db-peti${buka ? ' db-buka' : ''}`} aria-pressed={buka} aria-label="Buka peti kenangan" onClick={ketuk}>
        <img src={KADO.buka.src} alt="" width={KADO.buka.w} height={KADO.buka.h} loading="lazy" draggable={false} />
        <img src={KADO.tutup.src} alt="" width={KADO.tutup.w} height={KADO.tutup.h} loading="lazy" draggable={false} />
      </button>
      <div className="db-contoh db-merah">
        <KadoDasar d={d} saatSalin={() => denting(3)} />
        <img className="db-tangkai" src={TANGKAI.bugenvil.src} alt="" width={TANGKAI.bugenvil.w} height={TANGKAI.bugenvil.h} loading="lazy" draggable={false} />
      </div>
    </>
  );
}
