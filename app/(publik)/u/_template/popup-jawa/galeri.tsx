'use client';

import { useState } from 'react';
import type { FotoGaleri } from './tipe';
import Dialog from './dialog';
import { Ikon, gaya } from './umum';
import { suaraKertas } from './bunyi';

/* Galeri polaroid yang terselip di diorama sawah (maksimal 5 di meja; sisanya lewat "Lihat semua")
   dan lightbox berpindah dengan tombol atau panah keyboard. Keterangan dirender sebagai teks. */

const POSISI: [number, number, number][] = [[3, 2, -6], [53, 6, 5], [5, 31, 4], [51, 35, -5], [28, 61, 2]];

export default function Galeri({ foto }: { foto: FotoGaleri[] }) {
  const [ke, setKe] = useState<number | null>(null);
  const meja = foto.slice(0, POSISI.length);
  const pindah = (i: number) => setKe(((i % foto.length) + foto.length) % foto.length);
  const buka = (i: number) => { setKe(i); suaraKertas(); };
  const f = ke === null ? null : foto[ke];

  return (
    <>
      <div className="pj-meja">
        {/* eslint-disable @next/next/no-img-element */}
        <img className="pj-sawah" src="/popup-jawa/l2-sawah.webp" alt="" loading="lazy" width={760} height={998} />
        <img className="pj-depan" src="/popup-jawa/l5-bunga.webp" alt="" loading="lazy" width={760} height={1356} />
        {meja.map((x, i) => {
          const [px, py, r] = POSISI[i];
          return (
            <button
              key={`${i}-${x.src}`} type="button" className="pj-polaroid pj-pop" aria-label={`Perbesar foto: ${x.ket || x.alt}`}
              style={gaya({ '--x': `${px}%`, '--y': `${py}%`, '--r': `${r}deg`, '--d': i, '--z': i < 4 ? 2 : 6 })}
              onClick={() => buka(i)}
            >
              <img src={x.src} alt="" loading="lazy" width={600} height={400} />
              <span>{x.ket}</span>
            </button>
          );
        })}
        {/* eslint-enable @next/next/no-img-element */}
      </div>
      <p className="pj-teks-tengah" style={{ marginTop: 12, fontSize: 'calc(.82*var(--pj-r))' }}>
        Ketuk foto untuk memperbesar.
      </p>
      {foto.length > meja.length ? (
        <div className="pj-tombol-baris" style={{ marginTop: 0 }}>
          <button className="pj-tombol" type="button" onClick={() => buka(meja.length)}>Lihat semua {foto.length} foto</button>
        </div>
      ) : null}
      <Dialog
        terbuka={f !== null} onTutup={() => setKe(null)} kelas="pj-lihat" label="Foto galeri"
        onTombol={(e) => {
          if (ke === null) return;
          if (e.key === 'ArrowLeft') pindah(ke - 1);
          if (e.key === 'ArrowRight') pindah(ke + 1);
        }}
      >
        {f && ke !== null ? (
          <>
            <figure>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={f.src} alt={f.alt} />
              <figcaption>{f.ket}</figcaption>
            </figure>
            <div className="pj-kendali">
              <button className="pj-bulat" type="button" aria-label="Foto sebelumnya" onClick={() => pindah(ke - 1)}><Ikon id="kiri" /></button>
              <button className="pj-bulat" type="button" aria-label="Tutup" onClick={() => setKe(null)}><Ikon id="x" /></button>
              <button className="pj-bulat" type="button" aria-label="Foto berikutnya" onClick={() => pindah(ke + 1)}><Ikon id="kanan" /></button>
            </div>
          </>
        ) : null}
      </Dialog>
    </>
  );
}
