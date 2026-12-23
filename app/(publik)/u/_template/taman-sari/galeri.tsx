'use client';

import { useRef, useState } from 'react';
import type { FotoGaleri } from '../popup-jawa/tipe';
import Dialog from '../popup-jawa/dialog';
import { kurangiGerak } from '../popup-jawa/gerak';

/* Galeri geser berbingkai lengkung dan lightbox (tombol serta panah keyboard). */
export default function Galeri({ foto }: { foto: FotoGaleri[] }) {
  const deret = useRef<HTMLDivElement>(null);
  const [ke, setKe] = useState<number | null>(null);
  const f = ke === null ? null : foto[ke];
  const ganti = (n: number) => setKe((k) => (k === null ? k : (k + n + foto.length) % foto.length));
  const geser = (n: number) => {
    const g = deret.current;
    const satu = g?.firstElementChild as HTMLElement | null;
    if (g && satu) g.scrollBy({ left: n * (satu.offsetWidth + 16), behavior: kurangiGerak() ? 'auto' : 'smooth' });
  };
  return (
    <>
      <div className="ts-geser" ref={deret} tabIndex={0} role="group" aria-label="Galeri foto, geser ke samping">
        {foto.map((x, i) => (
          <button key={x.src} type="button" onClick={() => setKe(i)} aria-label={`Perbesar foto: ${x.alt}`}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={x.src} alt="" loading="lazy" />
          </button>
        ))}
      </div>
      {foto.length > 1 ? (
        <div className="ts-aksi ts-kiri">
          <button className="ts-tombol ts-garis" type="button" onClick={() => geser(-1)}>Sebelumnya</button>
          <button className="ts-tombol ts-garis" type="button" onClick={() => geser(1)}>Berikutnya</button>
        </div>
      ) : null}
      <Dialog
        terbuka={f !== null} onTutup={() => setKe(null)} kelas="ts-dialog ts-besar" label="Foto galeri"
        onTombol={(e) => { if (e.key === 'ArrowLeft') ganti(-1); if (e.key === 'ArrowRight') ganti(1); }}
      >
        {f ? (
          <div className="ts-besar-isi">
            <figure>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={f.src} alt={f.alt} />
              {f.ket ? <figcaption>{f.ket}</figcaption> : null}
            </figure>
            <div className="ts-aksi">
              {foto.length > 1 ? <button className="ts-tombol ts-garis" type="button" onClick={() => ganti(-1)}>Sebelumnya</button> : null}
              {foto.length > 1 ? <button className="ts-tombol ts-garis" type="button" onClick={() => ganti(1)}>Berikutnya</button> : null}
              <button className="ts-tombol" type="button" onClick={() => setKe(null)}>Tutup</button>
            </div>
          </div>
        ) : null}
      </Dialog>
    </>
  );
}
