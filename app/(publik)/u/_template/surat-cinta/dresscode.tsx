import { Kepala } from './umum';
import Kain, { type DataKain } from './kain';

/* Dress code: kain swatch dari catatan dress code + teksnya, serta catatan protokol/parkir bila ada. */

export type DataDresscode = {
  teks: string;
  kain: DataKain[];
  catatan: string[];
};

export default function Dresscode({ d }: { d: DataDresscode }) {
  return (
    <section className="sc-kertas sc-m-jatuh" style={{ ['--r' as string]: '1deg' }}>
      <div className="sc-isi sc-linen">
        <Kepala label="Busana & Tata Tertib" judul="Dress Code" />
        {d.teks ? <p className="sc-pengantar sc-muncul">{d.teks}</p> : null}
        {d.kain.length > 0 ? <Kain kain={d.kain} /> : null}
        {d.catatan.length > 0 ? (
          <div className="sc-catatan-ketik sc-muncul">
            <svg className="sc-penjepit" viewBox="0 0 22 54" aria-hidden="true"><path d="M7 14V40a4 4 0 0 0 8 0V8a6 6 0 0 0-12 0v34a8 8 0 0 0 16 0V16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
            <h3>Protokol &amp; Info Parkir</h3>
            <ul>{d.catatan.map((c, i) => <li key={i}>{c}</li>)}</ul>
          </div>
        ) : null}
      </div>
    </section>
  );
}
