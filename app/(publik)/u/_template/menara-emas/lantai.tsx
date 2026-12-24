'use client';
/* eslint-disable @next/next/no-img-element */

import { useCallback, useEffect, useRef, type CSSProperties, type ReactNode } from 'react';
import { useGulir } from '../laris/gulir';
import { kurangiGerak } from '../popup-jawa/gerak';
import { PINTU, type NamaPintu } from './aset';
import { denting, geser } from './bunyi';

/* Pintu lift dan papan enamel. Pantulan di logamnya bergeser mengikuti guliran. */

const pantul = (el: HTMLElement, p: number) => el.querySelectorAll<HTMLElement>(':scope > .me-logam > b, :scope > .me-ruang > .me-daun b').forEach((b) => { b.style.transform = `translate3d(0,${((p - 0.5) * 62).toFixed(2)}%,0)`; });

/** Ruang di balik sepasang pintu. Tanpa JS pintunya terbuka; dengan JS ia ditutup dulu, lalu terbuka saat dua pertiganya terlihat. */
export function Lantai({ pintu, kelas = '', sunyi, children }: { pintu: NamaPintu; kelas?: string; /** Tanpa denting, untuk pintu kecil. */ sunyi?: boolean; children: ReactNode }) {
  const el = useRef<HTMLDivElement>(null);
  const g = PINTU[pintu];
  useEffect(() => { if (!kurangiGerak()) el.current?.setAttribute('data-tutup', ''); }, []);
  const gambar = useCallback((p: number, e: HTMLElement) => {
    pantul(e, p);
    if (!e.hasAttribute('data-tutup')) return;
    const [t, h] = [window.innerHeight, e.offsetHeight];
    if (p * (t + h) < Math.min(h * 0.66, t * 0.5)) return;
    e.removeAttribute('data-tutup');
    if (sunyi) return;
    denting(0.6); geser();
  }, [sunyi]);
  useGulir(el, gambar);
  return (
    <div ref={el} className={`me-lantai ${kelas}`}>
      <i className="me-lampu" aria-hidden="true" /><i className="me-lampu" aria-hidden="true" />
      <div className="me-ruang">
        {children}
        {[0, 1].map((i) => (
          <div key={i} className={`me-daun me-daun-${i}`} aria-hidden="true">
            <span><img src={g.src} alt="" width={g.w} height={g.h} loading="lazy" draggable={false} /><i style={{ '--topeng': `url(${g.kilau})` } as CSSProperties}><b /></i></span>
          </div>
        ))}
      </div>
    </div>
  );
}

/** Papan enamel gading berbingkai kuningan berundak, tempat semua tulisan panjang. */
export function Papan({ kelas = '', children }: { kelas?: string; children: ReactNode }) {
  const el = useRef<HTMLDivElement>(null);
  const gambar = useCallback((p: number, e: HTMLElement) => pantul(e, p), []);
  useGulir(el, gambar);
  return <div ref={el} className={`me-papan ${kelas}`}><i className="me-logam" aria-hidden="true"><b /></i>{children}</div>;
}
