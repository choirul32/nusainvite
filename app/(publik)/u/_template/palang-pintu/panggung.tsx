/* eslint-disable @next/next/no-img-element */
import type { CSSProperties } from 'react';
import HujanBunga from '../adat/hujan-bunga';
import Rumpun from '../adat/rumpun';
import { ukur } from '../adat/umum';
import type { DataJudul } from '../popup-jawa/tipe';
import { DEPAN, KEMBANG, MANGGAR, ONDEL } from './aset';

/* Panggung pembuka sekaligus sampul: sinar label petasan berputar, kembang kelapa mengembang, dan sepasang
   ondel-ondel menari mengapit kedua mempelai. Gaya dasar = keadaan akhir; gerak.css mengatur sebelumnya. */

export type FotoPanggung = { potong: [string, string] | null; biasa: string | null; inisial: string };

/** Kipas kembang kelapa. */
export function Manggar({ banyak = 13, lebar = 84, kelas = '' }: { banyak?: number; lebar?: number; kelas?: string }) {
  return (
    <div className={`pp-manggar ${kelas}`} aria-hidden="true">
      {Array.from({ length: banyak }, (_, i) => (
        <i key={i} style={{ '--s': `${-lebar + (2 * lebar * i) / (banyak - 1)}deg`, '--n': Math.abs(i - (banyak - 1) / 2), '--fase': `${-((i * 7) % 11) / 4}s` } as CSSProperties}>
          <img src={MANGGAR.src} alt="" width={MANGGAR.w} height={MANGGAR.h} draggable={false} />
        </i>
      ))}
    </div>
  );
}

export function Ondel({ i, kelas = '' }: { i: 0 | 1; kelas?: string }) {
  const g = ONDEL[i];
  return <i className={`pp-ondel pp-ondel-${i + 1} ${kelas}`} aria-hidden="true"><img src={g.src} alt="" width={g.w} height={g.h} draggable={false} /></i>;
}

export default function Panggung({ judul, foto }: { judul: DataJudul; foto: FotoPanggung }) {
  const nama = `${judul.nama1} ${judul.nama2}`;
  return (
    <section className="ad-panggung pp-panggung" aria-label="Sampul undangan">
      <i className="pp-sinar" aria-hidden="true" /><i className="pp-raster" aria-hidden="true" />
      <div className="pp-adegan">
        <Manggar />
        <Ondel i={0} /><Ondel i={1} />
        {foto.potong ? (
          <div className="pp-mempelai">
            <img src={foto.potong[1]} alt={judul.nama2} draggable={false} />
            <img src={foto.potong[0]} alt={judul.nama1} draggable={false} />
          </div>
        ) : (
          <div className="pp-bundar">
            {foto.biasa ? <img src={foto.biasa} alt={`Foto ${judul.nama1} dan ${judul.nama2}`} draggable={false} /> : <span aria-hidden="true">{foto.inisial.replace('·', '&')}</span>}
          </div>
        )}
        <Rumpun helai={DEPAN} kelas="pp-depan ad-nanti" jeda={45} />
      </div>
      <HujanBunga butir={KEMBANG} jumlah={10} turun={[34, 64]} />
      <div className="pp-papan">
        <h1 style={{ ...ukur(nama), '--panjang': nama.length } as CSSProperties}>
          <span>{judul.nama1}</span> <span className="pp-dan">&amp;</span> <span>{judul.nama2}</span>
        </h1>
        {judul.tanggal ? <p>{judul.tanggal}</p> : null}
        <svg className="pp-gulir" viewBox="0 0 22 12" aria-hidden="true"><path d="M2 2l9 8 9-8" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
      </div>
    </section>
  );
}
