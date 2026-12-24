/* eslint-disable @next/next/no-img-element */
import { Fragment, type ComponentType, type CSSProperties, type ReactNode } from 'react';
import type { Gambar } from '../adat/rumpun';
import type { Butir, OpsiTaburan } from '../adat/taburan';
import { ukur } from '../adat/umum';
import type { DataJudul } from '../popup-jawa/tipe';

/* Panggung bersama seri taman: latar, benda khas taman, mempelai, rumpun di sudut, hamparan di kaki, dan
   nama. Gaya dasar = keadaan akhir; `--awal` di CSS = letak sebelum taman dibuka. */

export type FotoPanggung = { potong: [string, string] | null; biasa: string | null; inisial: string };
/** Selain `latar`, semua boleh kosong: tidak semua tema punya dahan, rumpun sudut, atau petak bunga di kaki. */
export type GambarPanggung = { latar: Gambar; kiri?: Gambar; kanan?: Gambar; atas?: Gambar; hampar?: string; jatuh: Butir[] };

export const Lapis = ({ g, kelas }: { g: Gambar; kelas: string }) => (
  <i className={`tm-lapis ${kelas}`} aria-hidden="true"><img src={g.src} alt="" width={g.w} height={g.h} draggable={false} /></i>
);

function Huruf({ teks, mulai }: { teks: string; mulai: number }) {
  let n = mulai;
  return teks.split(/\s+/).map((kata, k) => (
    <Fragment key={k}>{k ? ' ' : null}<span className="tm-kata">{[...kata].map((h, i) => <b key={i} style={{ '--i': n++ } as CSSProperties}>{h}</b>)}</span></Fragment>
  ));
}

type Props = {
  judul: DataJudul; foto: FotoPanggung; g: GambarPanggung;
  Hampar: ComponentType<{ src: string; geser?: number; kelas?: string }>;
  HujanBunga: ComponentType<OpsiTaburan & { mulai?: 'main' | 'selesai' | 'manual' }>;
  /** Di belakang mempelai. */ belakang?: ReactNode;
  /** Di depan mempelai, di belakang rumpun sudut. */ depan?: ReactNode;
};

export default function Panggung({ judul, foto, g, Hampar, HujanBunga, belakang, depan }: Props) {
  const nama = `${judul.nama1} ${judul.nama2}`;
  return (
    <section className={`ad-panggung tm-panggung${nama.length > 17 ? ' tm-dua-baris' : ''}`} aria-label="Sampul undangan">
      <img className="tm-latar" src={g.latar.src} alt="" width={g.latar.w} height={g.latar.h} draggable={false} fetchPriority="high" />
      {belakang}
      {foto.potong ? (
        <div className="tm-mempelai">
          <img src={foto.potong[1]} alt={judul.nama2} draggable={false} />
          <img src={foto.potong[0]} alt={judul.nama1} draggable={false} />
        </div>
      ) : (
        <div className="tm-relung">
          {foto.biasa ? <img src={foto.biasa} alt={`Foto ${judul.nama1} dan ${judul.nama2}`} draggable={false} /> : <span aria-hidden="true">{foto.inisial.replace('·', '&')}</span>}
        </div>
      )}
      <i className="tm-gelap" aria-hidden="true" />
      {depan}
      {g.atas ? <><Lapis g={g.atas} kelas="tm-atas tm-atas-kanan" /><Lapis g={g.atas} kelas="tm-atas" /></> : null}
      {g.kiri ? <Lapis g={g.kiri} kelas="tm-sudut-kiri" /> : null}{g.kanan ? <Lapis g={g.kanan} kelas="tm-sudut-kanan" /> : null}
      {g.hampar ? <Hampar src={g.hampar} kelas="tm-kaki" geser={0.2} /> : null}
      <HujanBunga butir={g.jatuh} jumlah={14} turun={[26, 54]} angin={7} mulai="main" />
      <div className="tm-nama">
        <h1 aria-label={`${judul.nama1} dan ${judul.nama2}`} style={{ ...ukur(nama), '--panjang': nama.length, '--sisi': Math.max(judul.nama1.length + 2, judul.nama2.length) } as CSSProperties}>
          <Huruf teks={judul.nama1} mulai={0} /> <span className="tm-kata tm-dan"><b style={{ '--i': judul.nama1.length } as CSSProperties}>&amp;</b></span> <Huruf teks={judul.nama2} mulai={judul.nama1.length + 1} />
        </h1>
        {judul.tanggal ? <p>{judul.tanggal}</p> : null}
      </div>
      <svg className="tm-gulir" viewBox="0 0 22 12" aria-hidden="true"><path d="M2 2l9 8 9-8" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
    </section>
  );
}
