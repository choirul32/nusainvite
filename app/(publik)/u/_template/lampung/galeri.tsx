'use client';

import { useState } from 'react';
import type { FotoGaleri } from '../popup-jawa/tipe';
import Dialog from '../popup-jawa/dialog';

/* Galeri selendang: foto berjajar digeser ke samping, diketuk untuk diperbesar. */
export default function Galeri({ foto }: { foto: FotoGaleri[] }) {
  const [ke, setKe] = useState<number | null>(null);
  const f = ke === null ? null : foto[ke];
  const geser = (n: number) => setKe((k) => (k === null ? k : (k + n + foto.length) % foto.length));
  return (
    <>
      <ul className="lp-selendang" aria-label="Foto galeri, geser ke samping">
        {foto.map((x, i) => (
          <li key={x.src}>
            <button type="button" onClick={() => setKe(i)} aria-label={`Perbesar foto: ${x.alt}`}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={x.src} alt="" loading="lazy" />
            </button>
            {x.ket ? <p>{x.ket}</p> : null}
          </li>
        ))}
      </ul>
      <Dialog
        terbuka={f !== null} onTutup={() => setKe(null)} kelas="lp-lihat" label="Foto galeri"
        onTombol={(e) => { if (e.key === 'ArrowLeft') geser(-1); if (e.key === 'ArrowRight') geser(1); }}
      >
        {f ? (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={f.src} alt={f.alt} />
            {f.ket ? <p>{f.ket}</p> : null}
            <div className="lp-baris">
              {foto.length > 1 ? <button className="lp-tombol" type="button" onClick={() => geser(-1)}>Sebelumnya</button> : null}
              {foto.length > 1 ? <button className="lp-tombol" type="button" onClick={() => geser(1)}>Berikutnya</button> : null}
              <button className="lp-tombol" type="button" onClick={() => setKe(null)}>Tutup</button>
            </div>
          </>
        ) : null}
      </Dialog>
    </>
  );
}
