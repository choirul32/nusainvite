/* eslint-disable @next/next/no-img-element */
import type { CSSProperties } from 'react';
import { CAHAYA, GANTUNG } from './aset';
import { Mawar, PAGI } from './kaca';
import { lengkung } from './pola';

/** Kaca patri di jendela ujung ruangan dan berkas cahaya yang turun darinya. Letaknya mengikuti latar. */
export function KacaUjung() {
  return (
    <>
      <svg className="tm-latar gc-ujung" viewBox="0 0 768 1366" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <defs><clipPath id="gc-ujung"><path d={lengkung(140, 640, 150)} /></clipPath></defs>
        <g transform="translate(314 150)" clipPath="url(#gc-ujung)">
          <path d="M0 0H140V640H0Z" fill="#fff8e4" />
          <g transform="translate(70 118) scale(.66)"><Mawar n={8} w={PAGI} timah="#8a6a2c" /></g>
          {[0, 1, 2].map((i) => <g key={i} transform={`translate(70 ${246 + i * 128}) scale(.6)`} opacity={0.8 - i * 0.2}><Mawar n={i % 2 ? 8 : 12} w={PAGI} timah="#8a6a2c" /></g>)}
        </g>
      </svg>
      <div className="gc-berkas" aria-hidden="true"><i /><i /><i /><i /></div>
    </>
  );
}

/** Bercak warna di lantai dan lentera gantung di atas. */
export function Lantai() {
  return (
    <>
      <div className="gc-lantai" aria-hidden="true">{[0, 1, 2].map((i) => <img key={i} src={CAHAYA.pagi} alt="" width={560} height={560} draggable={false} />)}</div>
      <div className="gc-gantungan" aria-hidden="true">{[0, 1, 2, 0, 1].map((n, i) => <img key={i} src={GANTUNG[n].src} alt="" width={GANTUNG[n].w} height={GANTUNG[n].h} draggable={false} style={{ '--i': i } as CSSProperties} />)}</div>
    </>
  );
}
