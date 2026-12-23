'use client';

import { useState } from 'react';
import type { FotoGaleri } from '../popup-jawa/tipe';
import Dialog from '../popup-jawa/dialog';

/* Galeri dua kolom (maksimal 6 di halaman) dan lightbox dengan tombol serta panah keyboard. */

const MAKS = 6;

export default function Galeri({ foto }: { foto: FotoGaleri[] }) {
  const [ke, setKe] = useState<number | null>(null);
  const f = ke === null ? null : foto[ke];
  const geser = (n: number) => setKe((k) => (k === null ? k : (k + n + foto.length) % foto.length));
  return (
    <>
      <div className="pr-foto">
        {foto.slice(0, MAKS).map((x, i) => (
          <button key={x.src} type="button" onClick={() => setKe(i)} aria-label={`Perbesar foto: ${x.alt}`}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={x.src} alt="" loading="lazy" />
            {x.ket ? <span>{x.ket}</span> : null}
          </button>
        ))}
      </div>
      {foto.length > MAKS ? <button className="pr-tombol" type="button" onClick={() => setKe(MAKS)}>Lihat semua {foto.length} foto</button> : null}
      <Dialog
        terbuka={f !== null} onTutup={() => setKe(null)} kelas="pr-lihat" label="Foto galeri"
        onTombol={(e) => { if (e.key === 'ArrowLeft') geser(-1); if (e.key === 'ArrowRight') geser(1); }}
      >
        {f ? (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={f.src} alt={f.alt} />
            <p>{f.ket}</p>
            <div className="pr-baris">
              {foto.length > 1 ? <button className="pr-tombol" type="button" onClick={() => geser(-1)}>Sebelumnya</button> : null}
              {foto.length > 1 ? <button className="pr-tombol" type="button" onClick={() => geser(1)}>Berikutnya</button> : null}
              <button className="pr-tombol" type="button" onClick={() => setKe(null)}>Tutup</button>
            </div>
          </>
        ) : null}
      </Dialog>
    </>
  );
}
