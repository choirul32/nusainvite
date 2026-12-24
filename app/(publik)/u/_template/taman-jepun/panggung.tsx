/* eslint-disable @next/next/no-img-element */
import { Fragment, type CSSProperties } from 'react';
import HujanBunga from '../adat/hujan-bunga';
import type { Gambar } from '../adat/rumpun';
import { ukur } from '../adat/umum';
import type { DataJudul } from '../popup-jawa/tipe';
import { CANDI, DAHAN, DAUN_KANAN, DAUN_KIRI, JATUH, LATAR, PENJOR } from './aset';
import Burung from './burung';

/* Panggung pembuka sekaligus sampul. Tiap lapis punya --awal (letak sebelum gerbang dibuka); gaya dasarnya
   adalah letak setelah tamu "masuk", jadi tombol Lewati cukup melepas kelas animasi. */

export type FotoPanggung = { potong: [string, string] | null; biasa: string | null; inisial: string };

const Lapis = ({ g, kelas }: { g: Gambar; kelas: string }) => (
  <i className={`tj-lapis ${kelas}`} aria-hidden="true"><img src={g.src} alt="" width={g.w} height={g.h} draggable={false} /></i>
);

/** Nama dipecah per huruf supaya bisa muncul satu-satu; kata tetap utuh saat berganti baris. */
function Huruf({ teks, mulai }: { teks: string; mulai: number }) {
  let n = mulai;
  return teks.split(/\s+/).map((kata, k) => (
    <Fragment key={k}>{k ? ' ' : null}<span className="tj-kata">{[...kata].map((h, i) => <b key={i} style={{ '--i': n++ } as CSSProperties}>{h}</b>)}</span></Fragment>
  ));
}

export default function Panggung({ judul, foto }: { judul: DataJudul; foto: FotoPanggung }) {
  const nama = `${judul.nama1} ${judul.nama2}`;
  return (
    <section className="ad-panggung tj-panggung" aria-label="Sampul undangan">
      <img className="tj-latar" src={LATAR.src} alt="" width={LATAR.w} height={LATAR.h} draggable={false} />
      <i className="tj-kabut" aria-hidden="true" /><i className="tj-kabut tj-kabut-2" aria-hidden="true" />
      <Lapis g={PENJOR} kelas="tj-penjor tj-penjor-kiri" /><Lapis g={PENJOR} kelas="tj-penjor" />
      <Lapis g={CANDI} kelas="tj-candi tj-candi-kiri" /><Lapis g={CANDI} kelas="tj-candi tj-candi-kanan" />
      <i className="tj-cahaya" aria-hidden="true" />
      {foto.potong ? (
        <div className="tj-mempelai">
          <img src={foto.potong[1]} alt={judul.nama2} draggable={false} />
          <img src={foto.potong[0]} alt={judul.nama1} draggable={false} />
        </div>
      ) : (
        <div className="tj-relung">
          {foto.biasa ? <img src={foto.biasa} alt={`Foto ${judul.nama1} dan ${judul.nama2}`} draggable={false} /> : <span aria-hidden="true">{foto.inisial.replace('·', '&')}</span>}
        </div>
      )}
      <div className="tj-lapis tj-dahan"><img src={DAHAN.src} alt="" width={DAHAN.w} height={DAHAN.h} draggable={false} /><Burung /></div>
      <Lapis g={DAUN_KIRI} kelas="tj-daun tj-daun-kiri" /><Lapis g={DAUN_KANAN} kelas="tj-daun tj-daun-kanan" />
      <i className="tj-gelap" aria-hidden="true" />
      <HujanBunga butir={JATUH} jumlah={11} turun={[26, 52]} angin={6} mulai="main" />
      <i className="tj-terbang" aria-hidden="true"><b /></i><i className="tj-terbang tj-terbang-2" aria-hidden="true"><b /></i>
      <div className="tj-nama">
        <h1 aria-label={`${judul.nama1} dan ${judul.nama2}`} style={{ ...ukur(nama), '--panjang': nama.length } as CSSProperties}>
          <Huruf teks={judul.nama1} mulai={0} /> <span className="tj-kata tj-dan"><b style={{ '--i': judul.nama1.length } as CSSProperties}>&amp;</b></span> <Huruf teks={judul.nama2} mulai={judul.nama1.length + 1} />
        </h1>
        {judul.tanggal ? <p>{judul.tanggal}</p> : null}
        <svg className="tj-gulir" viewBox="0 0 22 12" aria-hidden="true"><path d="M2 2l9 8 9-8" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" /></svg>
      </div>
    </section>
  );
}
