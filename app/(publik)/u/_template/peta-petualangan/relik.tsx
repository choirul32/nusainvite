'use client';

import { useState } from 'react';
import type { FotoGaleri } from '../popup-jawa/tipe';
import { kelangkaan, type InfoStage, type Kelangkaan } from './data';
import Lightbox from './lightbox';
import { Stage } from './umum';

/* Stage Relik: galeri sebagai slot inventori. Kelangkaan hanya hiasan warna, menurut urutan. */

const NAMA: Record<Kelangkaan, string> = { biasa: 'Biasa', langka: 'Langka', epik: 'Epik', legenda: 'Legendaris' };
const WARNA: Record<Kelangkaan, string> = { biasa: 'var(--emas)', langka: 'var(--langit)', epik: '#9a5cc6', legenda: 'var(--emas-terang)' };

export default function Relik({ info, foto }: { info: InfoStage; foto: FotoGaleri[] }) {
  const [ke, setKe] = useState<number | null>(null);
  const jenis = foto.map((_, i) => kelangkaan(i));
  const gambar = foto.map((f, i) => ({ src: f.src, alt: f.alt, judul: f.ket || `Relik ${i + 1}`, ket: `Relik ${NAMA[jenis[i]]}` }));
  return (
    <Stage info={info} kicker="Inventori" judul="Relik Kenangan" lencana={`${foto.length} Item`}>
      <p className="pt-pengantar">Item langka yang terkumpul sepanjang perjalanan. Ketuk untuk memeriksa.</p>
      <div className="pt-inventori">
        {foto.map((f, i) => (
          <button key={f.src} className={`pt-slot pt-${jenis[i]}`} type="button" aria-label={`Perbesar: ${f.alt}`} onClick={() => setKe(i)}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={f.src} alt="" loading="lazy" />
            <span>{f.ket || `Relik ${i + 1}`}</span>
          </button>
        ))}
      </div>
      <p className="pt-legenda-rar">
        {(['biasa', 'langka', 'epik', 'legenda'] as const).filter((k) => jenis.includes(k)).map((k) => <span key={k}><i style={{ background: WARNA[k] }} />{NAMA[k]}</span>)}
      </p>
      <Lightbox foto={gambar} ke={ke} onKe={setKe} />
    </Stage>
  );
}
