import type { CSSProperties } from 'react';
import type { DataJudul } from '../popup-jawa/tipe';
import { ukurNama } from './lipat';
import { KeHalaman } from './pindah';

/* Sampul depan. Dengan dua foto tanpa latar, nama pertama berada di belakang kepala dan nama kedua di
   depan badan. Tanpa itu: foto biasa memenuhi sampul; tanpa foto sama sekali: inisial raksasa. */

type Props = {
  judul: DataJudul; tanggal: string; tamu: string | null; inisial: [string, string];
  potong: [string, string] | null; foto: string | null;
};

function Nama({ teks, kelas, maks, awalan }: { teks: string; kelas: string; maks: number; awalan?: string }) {
  const { baris, ukuran } = ukurNama(awalan ? `${awalan} ${teks}`.replace(' ', ' ') : teks, maks);
  return (
    <span className={kelas} style={{ '--u': `${ukuran}cqw`, '--baris': baris.length } as CSSProperties}>
      {baris.map((b, i) => <span key={i}>{b}</span>)}
    </span>
  );
}

export default function Sampul({ judul, tanggal, tamu, inisial, potong, foto }: Props) {
  return (
    <div className={`mj-sampul${potong ? '' : ' mj-polos'}`}>
      {!potong && foto ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img className="mj-latar" src={foto} alt={`Foto ${judul.nama1} dan ${judul.nama2}`} draggable={false} />
      ) : null}
      {!potong && !foto ? <p className="mj-inisial" aria-hidden="true"><span>{inisial[0]}</span><span>{inisial[1]}</span></p> : null}
      <p className="mj-edisi"><span>{tanggal || 'Edisi pernikahan'}</span><span>Terbit sekali saja</span></p>
      <h1>
        <Nama teks={judul.nama1} kelas="mj-nama mj-satu" maks={36} />{' '}
        <Nama teks={judul.nama2} kelas="mj-nama mj-dua" maks={30} awalan="&" />
      </h1>
      {potong ? (
        <div className="mj-orang">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={potong[1]} alt={judul.nama2} draggable={false} />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={potong[0]} alt={judul.nama1} draggable={false} />
        </div>
      ) : null}
      <div className="mj-alamat">
        <p>Edisi khusus untuk</p>
        <b>{tamu ?? 'Tamu Undangan'}</b>
        <i className="mj-kode" aria-hidden="true" />
      </div>
      <KeHalaman kunci="isi" kelas="mj-tombol mj-buka">Buka majalah</KeHalaman>
    </div>
  );
}
