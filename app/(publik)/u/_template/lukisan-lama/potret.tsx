'use client';
/* eslint-disable @next/next/no-img-element */

import { useRef, type ReactNode } from 'react';
import { useGulir } from '../laris/gulir';
import { sembur } from '../laris/sembur';
import { getar } from '../popup-jawa/gerak';
import { BINGKAI, RUMPUN, SEMBUR } from './aset';
import { denting } from './bunyi';
import { Kupu } from './hiasan';
import { geserKilau } from './lukisan';

function hidup(p: number, el: HTMLElement) {
  geserKilau(p, el);
  const t = Math.min(1, Math.max(0, (p - 0.1) / 0.45)); const e = t * t * (3 - 2 * t);
  el.querySelectorAll<HTMLElement>('.ll-cabang').forEach((x) => { x.style.transform = `scale(${(0.55 + e * 0.45).toFixed(4)})`; });
}
/** Foto mempelai di bingkai bersepuh; rumpun bunganya keluar dari dua sudut. Diketuk, kelopaknya berhamburan. */
export default function Potret({ nama, ke, children }: { nama: string; ke: number; children: ReactNode }) {
  const el = useRef<HTMLDivElement>(null);
  useGulir(el, hidup);
  const cabang = (i: number, kelas: string) => <span className={`ll-cabang ${kelas}`} aria-hidden="true"><img src={RUMPUN[i].src} alt="" width={RUMPUN[i].w} height={RUMPUN[i].h} loading="lazy" draggable={false} /></span>;
  return (
    <div ref={el} className={`ll-bingkai ll-potret${ke ? ' ll-potret-dua' : ''}`}>
      <div className="ll-dalam">{children}</div>
      <img className="ll-kayu" src={BINGKAI.src} alt="" width={BINGKAI.w} height={BINGKAI.h} loading="lazy" draggable={false} />
      <span className="ll-kilau" aria-hidden="true"><i /></span>
      {cabang(ke ? 1 : 2, 'll-cabang-bawah')}{cabang(ke ? 3 : 0, 'll-cabang-atas')}
      <Kupu jenis={ke ? 'biru' : 'jingga'} gaya={ke ? { left: '12%', top: '66%', '--dari': '-50vw' } : { right: '12%', top: '64%', '--dari': '50vw', '--r': '20deg' }} />
      <button type="button" aria-label={`Taburi bunga di foto ${nama}`} onClick={() => { denting(ke + 1); getar(10); sembur(el.current, SEMBUR, { x: 50, y: 42, n: 18, jauh: 170 }); }} />
    </div>
  );
}
