'use client';

import { useState } from 'react';
import Dialog from '../popup-jawa/dialog';
import type { FotoGaleri } from '../popup-jawa/tipe';
import type { InfoBab } from './data';
import FotoBesar from './foto-besar';
import { Bab } from './umum';

/* Galeri: foto berselotip jatuh satu per satu ke album, diketuk untuk diperbesar (tombol, panah,
   atau geser). */

export default function Galeri({ info, foto }: { info: InfoBab; foto: FotoGaleri[] }) {
  const [ke, setKe] = useState<number | null>(null);
  const geser = (n: number) => setKe((k) => (k === null ? k : (k + n + foto.length) % foto.length));
  return (
    <Bab info={info} label="Album" judul="Lembar Kenangan" pengantar="Ketuk foto untuk melihat lebih dekat.">
      <div className="dk-galeri">
        {foto.map((g, i) => (
          <button className="dk-foto dk-muncul dk-jatuh" type="button" key={g.src} aria-label={`Perbesar: ${g.alt}`} onClick={() => setKe(i)}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={g.src} alt="" loading="lazy" />
            {g.ket ? <span>{g.ket}</span> : null}
          </button>
        ))}
      </div>
      <Dialog
        terbuka={ke !== null} onTutup={() => setKe(null)} kelas="dk-modal" label="Tampilan foto"
        onTombol={(e) => { if (e.key === 'ArrowLeft') geser(-1); if (e.key === 'ArrowRight') geser(1); }}
      >
        {ke === null ? null : <FotoBesar foto={foto} ke={ke} onPindah={geser} onTutup={() => setKe(null)} />}
      </Dialog>
    </Bab>
  );
}
