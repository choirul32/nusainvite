'use client';
/* eslint-disable @next/next/no-img-element */

import { useRef, useState } from 'react';
import GaleriBesar from '../adat/galeri-besar';
import { useGulir } from '../laris/gulir';
import type { FotoGaleri } from '../popup-jawa/tipe';
import { ANEMON, BAKUNG, BINGKAI, IRIS, MAWAR, PEONI, TULIP } from './aset';
import { petikan } from './bunyi';
import { geserKilau } from './lukisan';

const KUNTUM = [[PEONI, MAWAR], [IRIS, ANEMON], [BAKUNG, TULIP], [ANEMON, PEONI], [MAWAR, IRIS], [TULIP, BAKUNG]];

function Satu({ f, i, saat }: { f: FotoGaleri; i: number; saat: () => void }) {
  const el = useRef<HTMLButtonElement>(null);
  useGulir(el, geserKilau);
  return (
    <figure>
      <button ref={el} type="button" className="ll-bingkai" aria-label={`Perbesar: ${f.alt}`} onClick={saat}>
        <span className="ll-dalam"><img src={f.src} alt="" loading="lazy" draggable={false} /></span>
        <img className="ll-kayu" src={BINGKAI.src} alt="" width={BINGKAI.w} height={BINGKAI.h} loading="lazy" draggable={false} />
        <span className="ll-kilau" aria-hidden="true"><i /></span>
        <span className="ll-kuntum" aria-hidden="true">{KUNTUM[i % 6].map((g, k) => <img key={k} src={g.src} alt="" width={g.w} height={g.h} loading="lazy" draggable={false} />)}</span>
      </button>
      {f.ket ? <figcaption>{f.ket}</figcaption> : null}
    </figure>
  );
}

/** Dinding galeri: tiap foto di bingkai bersepuh dengan kuntum yang mekar di sudutnya. */
export default function Galeri({ foto }: { foto: FotoGaleri[] }) {
  const [besar, setBesar] = useState<number | null>(null);
  return (
    <>
      <ul className={`ll-galeri${foto.length === 1 ? ' ll-galeri-satu' : ''}`}>{foto.map((f, i) => <li key={i} className="ad-muncul"><Satu f={f} i={i} saat={() => { petikan(i); setBesar(i); }} /></li>)}</ul>
      <GaleriBesar foto={foto} ke={besar} onKe={setBesar} />
    </>
  );
}
