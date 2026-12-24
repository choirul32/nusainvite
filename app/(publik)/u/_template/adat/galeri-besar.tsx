'use client';

import { useRef } from 'react';
import Dialog from '../popup-jawa/dialog';
import type { FotoGaleri } from '../popup-jawa/tipe';

/* Foto galeri diperbesar: tombol, panah papan ketik, atau usap ke samping. */
type Props = { foto: FotoGaleri[]; ke: number | null; onKe: (ke: number | null) => void };

export default function GaleriBesar({ foto, ke, onKe }: Props) {
  const awal = useRef<number | null>(null);
  const f = ke === null ? null : foto[ke];
  const geser = (n: number) => { if (ke !== null) onKe((ke + n + foto.length) % foto.length); };
  return (
    <Dialog
      terbuka={f !== null} onTutup={() => onKe(null)} kelas="ad-lihat" label="Foto galeri"
      onTombol={(e) => { if (e.key === 'ArrowLeft') geser(-1); if (e.key === 'ArrowRight') geser(1); }}
    >
      {f ? (
        <div
          onPointerDown={(e) => { awal.current = e.clientX; }}
          onPointerUp={(e) => {
            const d = awal.current === null ? 0 : e.clientX - awal.current;
            awal.current = null;
            if (Math.abs(d) > 50 && foto.length > 1) geser(d < 0 ? 1 : -1);
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img key={f.src} src={f.src} alt={f.alt} draggable={false} />
          {f.ket ? <p>{f.ket}</p> : null}
          <div className="ad-baris">
            {foto.length > 1 ? <button className="ad-tombol" type="button" onClick={() => geser(-1)}>Sebelumnya</button> : null}
            {foto.length > 1 ? <button className="ad-tombol" type="button" onClick={() => geser(1)}>Berikutnya</button> : null}
            <button className="ad-tombol" type="button" onClick={() => onKe(null)}>Tutup</button>
          </div>
        </div>
      ) : null}
    </Dialog>
  );
}
