import TandaTangan, { type DataTtd } from './tanda-tangan';
import TombolBagikan from './tombol-bagikan';

/* Penutup surat: salam, tanda tangan tinta, segel lilin, "turut mengundang", lalu buku tamu
   tempat tamu menandatangani kartu kenangan (lokal, tidak dikirim ke server). */

export type DataPenutup = {
  kalimat: string;
  pasangan: string;
  turut: string[];
  kaki: string;
  judulBagikan: string;
  ttd: DataTtd;
};

export default function Penutup({ d }: { d: DataPenutup }) {
  return (
    <section className="sc-kertas sc-m-jatuh" style={{ ['--r' as string]: '0deg' }}>
      <div className="sc-isi sc-surat sc-penutup">
        <p className="sc-muncul">{d.kalimat}</p>
        <p className="sc-ttd-ket sc-muncul">Salam hangat penuh cinta,</p>
        <p className="sc-ttd sc-muncul">{d.pasangan}</p>
        <svg className="sc-segel-penutup sc-muncul" viewBox="0 0 100 100" aria-hidden="true"><use href="#sc-segel" /></svg>
        {d.turut.length > 0 ? (
          <div className="sc-turut sc-muncul">
            <span className="sc-label">Turut Mengundang</span>
            <p>{d.turut.join(' · ')}</p>
          </div>
        ) : null}
        <TandaTangan d={d.ttd} />
        <TombolBagikan judul={d.judulBagikan} />
        <p className="sc-kaki">{d.kaki}</p>
      </div>
    </section>
  );
}
