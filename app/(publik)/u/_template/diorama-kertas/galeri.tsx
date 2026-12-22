'use client';

import { useRef, useState } from 'react';
import Dialog from '../popup-jawa/dialog';
import type { FotoGaleri } from '../popup-jawa/tipe';
import type { InfoBab } from './data';
import { Bab } from './umum';

/* Galeri: foto berselotip, diketuk untuk diperbesar (tombol, panah, atau geser). */

export default function Galeri({ info, foto }: { info: InfoBab; foto: FotoGaleri[] }) {
  const [ke, setKe] = useState<number | null>(null);
  const x0 = useRef(0);
  const geser = (n: number) => setKe((k) => (k === null ? k : (k + n + foto.length) % foto.length));
  const f = ke === null ? null : foto[ke];
  const banyak = foto.length > 1;
  return (
    <Bab info={info} label="Album" judul="Lembar Kenangan" pengantar="Ketuk foto untuk melihat lebih dekat.">
      <div className="dk-galeri">
        {foto.map((g, i) => (
          <button className="dk-foto dk-muncul" type="button" key={g.src} aria-label={`Perbesar: ${g.alt}`} onClick={() => setKe(i)}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={g.src} alt="" loading="lazy" />
            {g.ket ? <span>{g.ket}</span> : null}
          </button>
        ))}
      </div>
      <Dialog
        terbuka={f !== null} onTutup={() => setKe(null)} kelas="dk-modal" label="Tampilan foto"
        onTombol={(e) => { if (e.key === 'ArrowLeft') geser(-1); if (e.key === 'ArrowRight') geser(1); }}
      >
        {f ? (
          <div
            className="dk-modal-isi"
            onTouchStart={(e) => { x0.current = e.touches[0].clientX; }}
            onTouchEnd={(e) => { const dx = e.changedTouches[0].clientX - x0.current; if (Math.abs(dx) > 50) geser(dx < 0 ? 1 : -1); }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={f.src} alt={f.alt} />
            {f.ket ? <h4>{f.ket}</h4> : null}
            <div className="dk-modal-kendali">
              {banyak ? <button className="dk-tombol dk-garis" type="button" aria-label="Foto sebelumnya" onClick={() => geser(-1)}>‹</button> : null}
              <button className="dk-tombol" type="button" onClick={() => setKe(null)}>Tutup</button>
              {banyak ? <button className="dk-tombol dk-garis" type="button" aria-label="Foto berikutnya" onClick={() => geser(1)}>›</button> : null}
            </div>
          </div>
        ) : null}
      </Dialog>
    </Bab>
  );
}
