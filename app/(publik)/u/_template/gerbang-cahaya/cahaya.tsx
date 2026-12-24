'use client';
/* eslint-disable @next/next/no-img-element */

import { useCallback, useRef, type CSSProperties } from 'react';
import { useGulir } from '../laris/gulir';
import { CAHAYA } from './aset';

/* Bercak cahaya kaca patri. Matahari bergerak selama undangan digulir, jadi bercaknya bergeser dan berputar. */
type Props = {
  /** Letak pusat dalam persen bagiannya, dan lebar dalam px. */ x: number; y: number; u: number;
  /** Jarak geser (px) dari awal sampai akhir guliran. */ geser?: [number, number]; putar?: number;
  rona?: 'pagi' | 'senja'; kuat?: number;
};
export default function Cahaya({ x, y, u, geser = [-60, 70], putar = 50, rona = 'pagi', kuat = 0.5 }: Props) {
  const el = useRef<HTMLElement>(null);
  const [gx, gy] = geser;
  const gambar = useCallback((p: number, e: HTMLElement) => { e.style.transform = `translate3d(${gx * (p * 2 - 1)}px,${gy * (p * 2 - 1)}px,0) skewX(-16deg) scaleY(.82) rotate(${putar * p}deg)`; }, [gx, gy, putar]);
  useGulir(el, gambar);
  return <i ref={el} className="gc-cahaya" aria-hidden="true" style={{ left: `${x}%`, top: `${y}%`, '--u': `${u}px`, '--kuat': kuat } as CSSProperties}><img src={CAHAYA[rona]} alt="" width={560} height={560} loading="lazy" draggable={false} /></i>;
}
