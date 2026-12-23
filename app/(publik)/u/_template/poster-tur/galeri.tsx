'use client';

import { useState } from 'react';
import type { FotoGaleri } from '../popup-jawa/tipe';
import Dialog from '../popup-jawa/dialog';
import FotoCetak from './foto-cetak';

/* Galeri tercetak hitam di kertas; diketuk menampilkan foto asli berwarna (tombol dan panah keyboard). */
export default function Galeri({ foto }: { foto: FotoGaleri[] }) {
  const [ke, setKe] = useState<number | null>(null);
  const f = ke === null ? null : foto[ke];
  const ganti = (n: number) => setKe((k) => (k === null ? k : (k + n + foto.length) % foto.length));
  return (
    <>
      <p className="sn-pengantar">Ketuk foto untuk melihat versi berwarna.</p>
      <div className="sn-galeri">
        {foto.map((x, i) => (
          <button key={x.src} type="button" onClick={() => setKe(i)} aria-label={`Lihat berwarna: ${x.alt}`}>
            <FotoCetak src={x.src} alt="" hitamSaja />
            {x.ket ? <span>{x.ket}</span> : null}
          </button>
        ))}
      </div>
      <Dialog
        terbuka={f !== null} onTutup={() => setKe(null)} kelas="sn-dialog sn-besar" label="Foto galeri"
        onTombol={(e) => { if (e.key === 'ArrowLeft') ganti(-1); if (e.key === 'ArrowRight') ganti(1); }}
      >
        {f ? (
          <div className="sn-besar-isi">
            <figure>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={f.src} alt={f.alt} />
              {f.ket ? <figcaption>{f.ket}</figcaption> : null}
            </figure>
            <div className="sn-aksi">
              {foto.length > 1 ? <button className="sn-tombol sn-garis" type="button" onClick={() => ganti(-1)}>Sebelumnya</button> : null}
              {foto.length > 1 ? <button className="sn-tombol sn-garis" type="button" onClick={() => ganti(1)}>Berikutnya</button> : null}
              <button className="sn-tombol" type="button" onClick={() => setKe(null)}>Tutup</button>
            </div>
          </div>
        ) : null}
      </Dialog>
    </>
  );
}
