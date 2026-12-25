'use client';
/* eslint-disable @next/next/no-img-element */

import { useEffect, useRef, useState, type CSSProperties, type ReactNode, type RefObject } from 'react';
import { useGulir } from '../laris/gulir';
import { BINGKAI, BUNGA_LUKISAN, type KodeLukisan, type NamaKupu, type NamaMekar } from './aset';
import { Kupu, Mekar } from './hiasan';

/** Sisi tempat bunganya terpotong tepi lukisan; di sana bunganya digeser keluar. */
const SISI: Record<KodeLukisan, 'kiri' | 'kanan' | 'tengah'> = { hijau: 'kanan', anggur: 'kiri', biru: 'tengah', umber: 'kiri', terung: 'kanan', lumut: 'kiri', teal: 'kiri', oker: 'kanan' };
const halus = (t: number) => { const p = Math.max(0, Math.min(1, t)); return p * p * (3 - 2 * p); };

/** Cahaya samping yang bergeser di sepuhan. Dipakai semua bingkai. */
export const geserKilau = (p: number, el: HTMLElement) => { const i = el.querySelector<HTMLElement>('.ll-kilau i'); if (i) i.style.transform = `translate3d(${((p - 0.5) * 92).toFixed(2)}%,0,0)`; };
/** Bunga mula-mula di dalam bingkai, lalu membesar melewatinya. */
function tumbuh(p: number, el: HTMLElement) {
  geserKilau(p, el);
  const b = el.querySelector<HTMLElement>('.ll-bunga');
  const t = halus((p - 0.12) / 0.42);
  if (b) b.style.transform = `translate3d(0,${((1 - t) * 34 - p * 14).toFixed(1)}px,0) scale(${(0.72 + t * 0.32).toFixed(4)})`;
}
export function useTampak(ref: RefObject<HTMLElement | null>, tepi = '-30%') {
  const [tampak, setTampak] = useState(false);
  useEffect(() => {
    const x = ref.current;
    if (!x) return;
    const io = new IntersectionObserver((e) => { if (e[e.length - 1].isIntersecting) { io.disconnect(); setTampak(true); } }, { rootMargin: `0px 0px ${tepi} 0px` });
    io.observe(x);
    return () => io.disconnect();
  }, [ref, tepi]);
  return tampak;
}

type Props = { kode: KodeLukisan; kupu?: NamaKupu; mekar?: NamaMekar; /** Isi bidang kosong di bawah bunga. */ children?: ReactNode };
/** Lukisan berbingkai yang bunganya tumbuh keluar saat digulir. */
export default function Lukisan({ kode, kupu, mekar, children }: Props) {
  const el = useRef<HTMLDivElement>(null);
  const tampak = useTampak(el);
  useGulir(el, tumbuh);
  const g = BUNGA_LUKISAN[kode]; const kanan = SISI[kode] === 'kanan';
  return (
    <div ref={el} className={`ll-bingkai ll-lukisan ll-ke-${SISI[kode]}`}>
      <div className="ll-dalam" style={{ backgroundImage: `url(/lukisan-lama/l-${kode}.webp)` }} />
      <img className="ll-kayu" src={BINGKAI.src} alt="" width={BINGKAI.w} height={BINGKAI.h} loading="lazy" draggable={false} />
      <span className="ll-kilau" aria-hidden="true"><i /></span>
      <div className="ll-bunga" aria-hidden="true"><img src={g.src} alt="" width={g.w} height={g.h} loading="lazy" draggable={false} /><i className="ll-embun" style={{ left: '46%', top: '40%' }} /><i className="ll-embun" style={{ left: kanan ? '74%' : '27%', top: '52%', '--tunda': '-2.6s' } as CSSProperties} /></div>
      {children}
      {mekar ? <Mekar bunga={mekar} buka={tampak} gaya={kanan ? { left: '-3%', bottom: '-7%', rotate: '-13deg' } : { right: '-3%', bottom: '-7%', rotate: '13deg' }} /> : null}
      {kupu ? <Kupu jenis={kupu} gaya={kanan ? { left: '14%', top: '56%', '--dari': '-50vw' } : { right: '12%', top: '60%', '--dari': '50vw', '--r': '22deg' }} /> : null}
    </div>
  );
}

function turun(p: number, el: HTMLElement) {
  const b = el.firstElementChild as HTMLElement | null;
  const t = halus(p / 0.5);
  if (b) b.style.transform = `translate3d(0,${((1 - t) * -46 + (p - 0.5) * 26).toFixed(1)}px,0) scale(${(0.86 + t * 0.16).toFixed(4)})`;
}
/** Bunga lukisan yang menjuntai melewati lis ke dinding di bawahnya. */
export function Juntai({ kode }: { kode: KodeLukisan }) {
  const el = useRef<HTMLDivElement>(null);
  useGulir(el, turun);
  const g = BUNGA_LUKISAN[kode];
  return <div ref={el} className={`ll-juntai ll-ke-${SISI[kode]}`} aria-hidden="true" style={{ aspectRatio: `${g.w} / ${g.h}` }}><div><img src={g.src} alt="" width={g.w} height={g.h} loading="lazy" draggable={false} /></div></div>;
}
