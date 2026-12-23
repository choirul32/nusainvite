'use client';

import { useRef, useState } from 'react';
import type { FotoGaleri } from '../popup-jawa/tipe';
import Dialog from '../popup-jawa/dialog';

/* Galeri "Di balik layar": foto diketuk membuka tampilan penuh yang bisa digeser ke samping. */

export default function Galeri({ foto }: { foto: FotoGaleri[] }) {
  const [ke, setKe] = useState<number | null>(null);
  const awal = useRef<number | null>(null);
  const f = ke === null ? null : foto[ke];
  const ganti = (n: number) => setKe((k) => (k === null ? k : (k + n + foto.length) % foto.length));
  return (
    <>
      <h2>Di balik layar</h2>
      <p className="mj-pengantar">Ketuk foto untuk melihatnya lebih besar.</p>
      <div className="mj-galeri">
        {foto.map((x, i) => (
          <button key={x.src} type="button" onClick={() => setKe(i)} aria-label={`Perbesar: ${x.alt}`}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={x.src} alt="" loading="lazy" draggable={false} />
            {x.ket ? <span>{x.ket}</span> : null}
          </button>
        ))}
      </div>
      <Dialog
        terbuka={f !== null} onTutup={() => setKe(null)} kelas="mj-dialog mj-besar" label="Foto galeri"
        onTombol={(e) => { if (e.key === 'ArrowLeft') ganti(-1); if (e.key === 'ArrowRight') ganti(1); }}
      >
        {f ? (
          <div className="mj-besar-isi">
            <figure
              onPointerDown={(e) => { awal.current = e.clientX; }}
              onPointerUp={(e) => { const d = e.clientX - (awal.current ?? e.clientX); awal.current = null; if (foto.length > 1 && Math.abs(d) > 45) ganti(d < 0 ? 1 : -1); }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={f.src} alt={f.alt} draggable={false} />
              {f.ket ? <figcaption>{f.ket}</figcaption> : null}
            </figure>
            <div className="mj-aksi">
              {foto.length > 1 ? <button className="mj-tombol mj-garis" type="button" onClick={() => ganti(-1)}>Sebelumnya</button> : null}
              {foto.length > 1 ? <button className="mj-tombol mj-garis" type="button" onClick={() => ganti(1)}>Berikutnya</button> : null}
              <button className="mj-tombol mj-putih" type="button" onClick={() => setKe(null)}>Tutup</button>
            </div>
          </div>
        ) : null}
      </Dialog>
    </>
  );
}
