'use client';

import { useRef, useState } from 'react';
import Dialog from '../popup-jawa/dialog';
import type { FotoGaleri } from '../popup-jawa/tipe';
import { Halaman, Stabilo } from './umum';

/* Galeri: foto ditempel di buku tulis, diketuk untuk diperbesar (tombol, panah, atau geser). */

export default function Galeri({ foto }: { foto: FotoGaleri[] }) {
  const [ke, setKe] = useState<number | null>(null);
  const x0 = useRef(0);
  const geser = (n: number) => setKe((k) => (k === null ? k : (k + n + foto.length) % foto.length));
  const f = ke === null ? null : foto[ke];
  const banyak = foto.length > 1;
  return (
    <Halaman id="galeri" label="Kenang-kenangan" judul={<>Ditempel di <Stabilo>buku tulis</Stabilo></>}>
      <div className="rc-galeri">
        {foto.map((g, i) => (
          <button className="rc-foto" type="button" key={g.src} aria-label={`Perbesar: ${g.alt}`} onClick={() => setKe(i)}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={g.src} alt="" loading="lazy" />
            {g.ket ? <span>{g.ket}</span> : null}
          </button>
        ))}
      </div>
      <Dialog
        terbuka={f !== null} onTutup={() => setKe(null)} kelas="rc-modal" label="Tampilan foto"
        onTombol={(e) => { if (e.key === 'ArrowLeft') geser(-1); if (e.key === 'ArrowRight') geser(1); }}
      >
        {f ? (
          <div
            onTouchStart={(e) => { x0.current = e.touches[0].clientX; }}
            onTouchEnd={(e) => { const dx = e.changedTouches[0].clientX - x0.current; if (Math.abs(dx) > 50) geser(dx < 0 ? 1 : -1); }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={f.src} alt={f.alt} />
            {f.ket ? <p>{f.ket}</p> : null}
            <div className="rc-modal-kendali">
              {banyak ? <button className="rc-tombol rc-putih" type="button" aria-label="Sebelumnya" onClick={() => geser(-1)}>←</button> : null}
              <button className="rc-tombol" type="button" onClick={() => setKe(null)}>Tutup</button>
              {banyak ? <button className="rc-tombol rc-putih" type="button" aria-label="Berikutnya" onClick={() => geser(1)}>→</button> : null}
            </div>
          </div>
        ) : null}
      </Dialog>
    </Halaman>
  );
}
