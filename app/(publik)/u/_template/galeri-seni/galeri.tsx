'use client';

import { useState, type CSSProperties, type PointerEvent } from 'react';
import type { FotoGaleri } from '../popup-jawa/tipe';
import Dialog from '../popup-jawa/dialog';
import { Karya } from './karya';

/* Dinding galeri bergaya salon. Foto diketuk membuka tampilan besar dengan kaca pembesar: tekan dan geser. */

const PERBESAR = 2.4;
const LENSA = 170;

function KacaPembesar({ f }: { f: FotoGaleri }) {
  const [lensa, setLensa] = useState<CSSProperties | null>(null);
  const gerak = (e: PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const x = Math.min(r.width, Math.max(0, e.clientX - r.left));
    const y = Math.min(r.height, Math.max(0, e.clientY - r.top));
    /* Di layar sentuh lensa muncul di atas jari. */
    const naik = e.pointerType === 'mouse' ? 0 : LENSA * 0.62;
    setLensa({
      left: x - LENSA / 2, top: y - LENSA / 2 - naik,
      backgroundImage: `url("${f.src}")`,
      backgroundSize: `${r.width * PERBESAR}px ${r.height * PERBESAR}px`,
      backgroundPosition: `${LENSA / 2 - x * PERBESAR}px ${LENSA / 2 - y * PERBESAR}px`,
    });
  };
  const lepas = () => setLensa(null);
  return (
    <div
      className="gs-periksa" onPointerMove={(e) => { if (e.pointerType === 'mouse' || lensa) gerak(e); }}
      onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); gerak(e); }}
      onPointerUp={(e) => { if (e.pointerType !== 'mouse') lepas(); }} onPointerCancel={lepas} onPointerLeave={lepas}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={f.src} alt={f.alt} draggable={false} />
      {lensa ? <i className="gs-lensa" style={lensa} aria-hidden="true" /> : null}
    </div>
  );
}

export default function Galeri({ foto }: { foto: FotoGaleri[] }) {
  const [ke, setKe] = useState<number | null>(null);
  const f = ke === null ? null : foto[ke];
  const ganti = (n: number) => setKe((k) => (k === null ? k : (k + n + foto.length) % foto.length));
  return (
    <>
      <p className="gs-pengantar">Ketuk foto untuk melihatnya dari dekat.</p>
      <div className="gs-galeri">
        {foto.map((x, i) => (
          <button key={x.src} type="button" onClick={() => setKe(i)} aria-label={`Lihat dari dekat: ${x.alt}`}>
            <Karya lampu={false}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={x.src} alt="" loading="lazy" />
            </Karya>
            {x.ket ? <span>{x.ket}</span> : null}
          </button>
        ))}
      </div>
      <Dialog
        terbuka={f !== null} onTutup={() => setKe(null)} kelas="gs-dialog gs-besar" label="Foto galeri"
        onTombol={(e) => { if (e.key === 'ArrowLeft') ganti(-1); if (e.key === 'ArrowRight') ganti(1); }}
      >
        {f ? (
          <div className="gs-besar-isi">
            <figure>
              <KacaPembesar key={f.src} f={f} />
              <figcaption>{f.ket ? <b>{f.ket}</b> : null}Tekan dan geser foto untuk memakai kaca pembesar.</figcaption>
            </figure>
            <div className="gs-aksi">
              {foto.length > 1 ? <button className="gs-tombol gs-garis" type="button" onClick={() => ganti(-1)}>Sebelumnya</button> : null}
              {foto.length > 1 ? <button className="gs-tombol gs-garis" type="button" onClick={() => ganti(1)}>Berikutnya</button> : null}
              <button className="gs-tombol" type="button" onClick={() => setKe(null)}>Tutup</button>
            </div>
          </div>
        ) : null}
      </Dialog>
    </>
  );
}
