'use client';

import { useRef, type KeyboardEvent } from 'react';
import Dialog from '../popup-jawa/dialog';
import { Ikon } from './umum';

/* Tampilan besar foto: tombol, panah keyboard, atau geser. `ke` null berarti tertutup. */

export type Gambar = { src: string; alt: string; judul: string; ket: string };

export default function Lightbox({ foto, ke, onKe }: { foto: Gambar[]; ke: number | null; onKe: (i: number | null) => void }) {
  const x0 = useRef(0);
  const geser = (n: number) => { if (ke !== null) onKe((ke + n + foto.length) % foto.length); };
  const tombol = (e: KeyboardEvent<HTMLDialogElement>) => {
    if (e.key === 'ArrowLeft') geser(-1);
    if (e.key === 'ArrowRight') geser(1);
  };
  const f = ke === null ? null : foto[ke];
  const banyak = foto.length > 1;
  return (
    <Dialog terbuka={f !== null} onTutup={() => onKe(null)} kelas="pt-modal" label="Tampilan foto" onTombol={tombol}>
      {f ? (
        <div
          onTouchStart={(e) => { x0.current = e.touches[0].clientX; }}
          onTouchEnd={(e) => { const dx = e.changedTouches[0].clientX - x0.current; if (Math.abs(dx) > 50) geser(dx < 0 ? 1 : -1); }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={f.src} alt={f.alt} />
          <h4>{f.judul}</h4>
          {f.ket ? <p>{f.ket}</p> : null}
          <div className="pt-modal-kendali">
            {banyak ? <button className="pt-btn" type="button" aria-label="Sebelumnya" onClick={() => geser(-1)}><Ikon id="kiri" /></button> : null}
            <button className="pt-btn" type="button" onClick={() => onKe(null)}><Ikon id="tutup" />Tutup</button>
            {banyak ? <button className="pt-btn" type="button" aria-label="Berikutnya" onClick={() => geser(1)}><Ikon id="kanan" /></button> : null}
          </div>
        </div>
      ) : null}
    </Dialog>
  );
}
