'use client';

import { useCallback, useRef, type ReactNode } from 'react';
import { useGulir } from '../laris/gulir';
import { engsel, kaca } from './bunyi';
import { Mawar, PAGI } from './kaca';

const Sisi = ({ sisi }: { sisi: 'kiri' | 'kanan' }) => <i className={`gc-sayap gc-sayap-${sisi}`} aria-hidden="true"><svg viewBox="-104 -104 208 208"><Mawar n={8} w={PAGI} timah="#6b4a14" /></svg></i>;

/** Pintu lengkung kecil. Terbuka sendiri lewat CSS saat terlihat; ketukan menutup dan membukanya lagi. */
export function Ambang({ children }: { children: ReactNode }) {
  const el = useRef<HTMLDivElement>(null);
  const jam = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const ketuk = (e: React.MouseEvent) => {
    if ((e.target as Element).closest('a,button') || window.getSelection()?.toString()) return;
    engsel();
    el.current?.classList.add('gc-tutup');
    clearTimeout(jam.current);
    jam.current = setTimeout(() => { el.current?.classList.remove('gc-tutup'); engsel(); }, 620);
  };
  return <div ref={el} className="gc-ambang tm-tanpa-ketuk" onClick={ketuk}><div className="gc-ambang-isi">{children}<Sisi sisi="kiri" /><Sisi sisi="kanan" /></div></div>;
}

const terang = (p: number, el: HTMLElement) => { el.style.setProperty('--n', String(Math.max(0, Math.min(1, (p - 0.24) / 0.24)))); };
/** Jendela yang menyala mengikuti guliran, lengkap dengan bayangan warnanya di dinding. */
export function Nyala({ children }: { children: ReactNode }) {
  const el = useRef<HTMLDivElement>(null);
  const gambar = useCallback((p: number, e: HTMLElement) => terang(p, e), []);
  useGulir(el, gambar);
  return <div ref={el} className="gc-nyala tm-tanpa-ketuk" onClick={() => { kaca(2); el.current?.animate([{ filter: 'brightness(1.6)' }, { filter: 'none' }], 700); }}><i className="gc-pancar" aria-hidden="true" />{children}</div>;
}
