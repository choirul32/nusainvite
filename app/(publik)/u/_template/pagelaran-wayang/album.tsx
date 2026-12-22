'use client';

import { useRef, useState, type KeyboardEvent } from 'react';
import type { FotoGaleri } from '../popup-jawa/tipe';
import Dialog from '../popup-jawa/dialog';
import Bab from './bab';

/* Album keluarga: kisi foto (warna asli), diketuk untuk tampilan besar dengan geser/tombol/panah. */

export default function Album({ foto }: { foto: FotoGaleri[] }) {
  const [ke, setKe] = useState<number | null>(null);
  const x0 = useRef<number | null>(null);
  const geser = (n: number) => setKe((k) => (k === null ? k : (k + n + foto.length) % foto.length));
  const tombol = (e: KeyboardEvent<HTMLDialogElement>) => {
    if (e.key === 'ArrowLeft') geser(-1);
    if (e.key === 'ArrowRight') geser(1);
  };
  const f = ke === null ? null : foto[ke];

  return (
    <Bab id="galeri" judul="Album keluarga" pengantar="Ketuk foto untuk melihatnya lebih besar.">
      <div className="pw-album">
        {foto.map((g, i) => (
          <button key={g.src} type="button" onClick={() => setKe(i)} aria-label={`Perbesar: ${g.alt}`}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={g.src} alt={g.alt} loading="lazy" />
          </button>
        ))}
      </div>
      <Dialog terbuka={f !== null} onTutup={() => setKe(null)} kelas="pw-besar" label="Foto album" onTombol={tombol}>
        {f ? (
          <>
            <figure
              onTouchStart={(e) => { x0.current = e.touches[0].clientX; }}
              onTouchEnd={(e) => {
                const dx = e.changedTouches[0].clientX - (x0.current ?? e.changedTouches[0].clientX);
                if (Math.abs(dx) > 50) geser(dx < 0 ? 1 : -1);
                x0.current = null;
              }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={f.src} alt={f.alt} />
              {f.ket ? <figcaption>{f.ket}</figcaption> : null}
            </figure>
            <div>
              {foto.length > 1 ? <button className="pw-tbl" type="button" onClick={() => geser(-1)}>Sebelumnya</button> : null}
              {foto.length > 1 ? <button className="pw-tbl" type="button" onClick={() => geser(1)}>Berikutnya</button> : null}
              <button className="pw-tbl" type="button" onClick={() => setKe(null)}>Tutup</button>
            </div>
          </>
        ) : null}
      </Dialog>
    </Bab>
  );
}
