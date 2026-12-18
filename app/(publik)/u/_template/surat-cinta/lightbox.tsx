'use client';

import { useEffect, useLayoutEffect, useRef, useState, type PointerEvent as PointerReact } from 'react';
import Modal from './modal';
import { Ikon } from './umum';
import { kurangiGerak } from './pakai-efek';
import { desis } from './bunyi';

/* Lightbox foto: geser/panah/tombol untuk berpindah, Escape menutup. Foto membesar dari posisi asalnya. */

export type FotoGaleri = { src: string; ket: string; alt: string };

type Props = { foto: FotoGaleri[]; indeks: number; dari: DOMRect | null; onGanti: (i: number) => void; onTutup: () => void };

export default function Lightbox({ foto, indeks, dari, onGanti, onTutup }: Props) {
  const fig = useRef<HTMLElement>(null);
  const x0 = useRef<number | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const [pudar, setPudar] = useState(false);
  const f = foto[indeks];

  useEffect(() => () => clearTimeout(timer.current), []);

  /* Animasi masuk: dari posisi/ukuran foto di meja ke tengah layar. */
  useLayoutEffect(() => {
    const el = fig.current;
    if (!el || !dari || kurangiGerak()) return;
    const b = el.getBoundingClientRect();
    el.style.transition = 'none';
    el.style.transform = `translate3d(${dari.left + dari.width / 2 - (b.left + b.width / 2)}px,${dari.top + dari.height / 2 - (b.top + b.height / 2)}px,0) scale(${(dari.width / b.width).toFixed(3)}) rotate(-6deg)`;
    void el.offsetWidth;
    el.style.transition = 'transform .6s var(--e-kertas)';
    el.style.transform = '';
  }, [dari]);

  const ganti = (arah: number) => {
    setPudar(true);
    desis(0.1, 2600, 0.8, 0.08);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => { onGanti((indeks + arah + foto.length) % foto.length); setPudar(false); }, kurangiGerak() ? 0 : 180);
  };

  const tombol = (e: KeyboardEvent) => {
    if (e.key === 'ArrowLeft') ganti(-1);
    else if (e.key === 'ArrowRight') ganti(1);
  };
  const lepas = (e: PointerReact<HTMLElement>) => {
    if (x0.current === null) return;
    const d = e.clientX - x0.current;
    x0.current = null;
    if (Math.abs(d) > 50) ganti(d < 0 ? 1 : -1);
  };

  return (
    <Modal label="Pratinjau foto" onTutup={onTutup} onTombol={tombol}>
      <button className="sc-modal-tutup" type="button" aria-label="Tutup" onClick={onTutup}><Ikon id="tutup" /></button>
      <button className="sc-nav-foto sc-kiri" type="button" aria-label="Foto sebelumnya" onClick={() => ganti(-1)}><Ikon id="kiri" /></button>
      <figure className="sc-modal-foto" ref={fig} onPointerDown={(e) => { x0.current = e.clientX; }} onPointerUp={lepas}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className={pudar ? 'sc-ganti' : undefined} src={f.src} alt={f.alt} />
        <span className="sc-nomor-foto">{indeks + 1} / {foto.length}</span>
        {f.ket ? <p>{f.ket}</p> : null}
      </figure>
      <button className="sc-nav-foto sc-kanan" type="button" aria-label="Foto berikutnya" onClick={() => ganti(1)}><Ikon id="kanan" /></button>
    </Modal>
  );
}
