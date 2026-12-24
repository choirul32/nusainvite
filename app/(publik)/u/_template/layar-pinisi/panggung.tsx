/* eslint-disable @next/next/no-img-element */
import { Fragment, type CSSProperties } from 'react';
import HujanBunga from '../adat/hujan-bunga';
import { ukur } from '../adat/umum';
import type { DataJudul } from '../popup-jawa/tipe';
import { KELOPAK } from './aset';
import Kapal from './kapal';
import Ombak from './ombak';

/* Panggung pembuka sekaligus sampul: pinisi di laut bunga saat senja, kedua mempelai muncul dari ombak
   depan. Gaya dasar = keadaan akhir; gerak.css mengatur keadaan sebelumnya. */

export type FotoPanggung = { potong: [string, string] | null; biasa: string | null; inisial: string };

const Camar = ({ n }: { n: number }) => (
  <svg className={`pn-camar pn-camar-${n}`} viewBox="0 0 60 24" aria-hidden="true"><path d="M2 14Q14 2 30 15Q46 2 58 14" fill="none" stroke="currentColor" strokeWidth="3.4" strokeLinecap="round" /></svg>
);

export default function Panggung({ judul, foto }: { judul: DataJudul; foto: FotoPanggung }) {
  const nama = `${judul.nama1} ${judul.nama2}`;
  let n = 0;
  const huruf = (t: string) => t.split(/\s+/).map((k, i) => <Fragment key={i}>{i ? ' ' : null}<span className="pn-kata">{[...k].map((h, j) => <b key={j} style={{ '--i': n++ } as CSSProperties}>{h}</b>)}</span></Fragment>);
  return (
    <section className={`ad-panggung pn-panggung${nama.length > 17 ? ' pn-dua-baris' : ''}`} aria-label="Sampul undangan">
      <i className="pn-fajar" aria-hidden="true" />
      <i className="pn-surya" aria-hidden="true" />
      {[1, 2, 3].map((x) => <i key={x} className={`pn-awan pn-awan-${x}`} aria-hidden="true" />)}
      <Camar n={1} /><Camar n={2} /><Camar n={3} />
      <Ombak n={1} />
      <Kapal />
      <Ombak n={2} />
      {foto.potong ? (
        <div className="pn-mempelai">
          <img src={foto.potong[1]} alt={judul.nama2} draggable={false} />
          <img src={foto.potong[0]} alt={judul.nama1} draggable={false} />
        </div>
      ) : (
        <div className="pn-foto-layar"><div>{foto.biasa ? <img src={foto.biasa} alt={`Foto ${judul.nama1} dan ${judul.nama2}`} draggable={false} /> : <span aria-hidden="true">{foto.inisial.replace('·', '&')}</span>}</div></div>
      )}
      <Ombak n={3} />
      <HujanBunga butir={KELOPAK} jumlah={12} turun={[24, 50]} angin={34} mulai="main" />
      <div className="pn-nama">
        <h1 aria-label={`${judul.nama1} dan ${judul.nama2}`} style={{ ...ukur(nama), '--panjang': nama.length, '--sisi': Math.max(judul.nama1.length + 2, judul.nama2.length) } as CSSProperties}>
          {huruf(judul.nama1)} <span className="pn-kata pn-dan"><b style={{ '--i': n++ } as CSSProperties}>&amp;</b></span> {huruf(judul.nama2)}
        </h1>
        {judul.tanggal ? <p>{judul.tanggal}</p> : null}
      </div>
      <svg className="pn-gulir" viewBox="0 0 22 12" aria-hidden="true"><path d="M2 2l9 8 9-8" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
    </section>
  );
}
