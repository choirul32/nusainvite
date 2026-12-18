import Stiker, { type Potret } from './stiker';

/* Kertas kop pertama: stiker pengantin menjadi kepala surat, lalu nama, sapaan tamu, dan pembuka. */

export type DataKop = {
  /** "Minggu, 20 Desember 2026"; '' bila belum ada sesi. */
  tanggal: string;
  nama1: string;
  nama2: string;
  potret: [Potret, Potret];
  tamu: string;
};

export default function Kop({ d }: { d: DataKop }) {
  return (
    <section className="sc-kertas sc-m-jatuh" style={{ ['--r' as string]: '0deg' }}>
      <div className="sc-isi sc-surat sc-kop">
        <svg className="sc-bunga-sudut sc-ka" viewBox="0 0 120 120" aria-hidden="true"><use href="#sc-cabang" /></svg>
        <svg className="sc-bunga-sudut sc-ki" viewBox="0 0 120 120" aria-hidden="true"><use href="#sc-cabang" /></svg>
        {d.tanggal ? <p className="sc-tanggal sc-muncul">{d.tanggal}</p> : null}
        <div className="sc-stiker-kop sc-muncul" style={{ ['--d' as string]: '.15s' }}>
          <Stiker potret={d.potret} />
        </div>
        <div className="sc-kepala sc-muncul" style={{ ['--d' as string]: '.3s' }}><span className="sc-label sc-walimah">Undangan Pernikahan</span></div>
        <h1 className="sc-pasangan sc-muncul" style={{ ['--d' as string]: '.45s' }}>{d.nama1} <em>&amp;</em> {d.nama2}</h1>
        <div className="sc-sapaan sc-muncul" style={{ ['--d' as string]: '.6s' }}>
          <p className="sc-kepada">Kepada yang terkasih,</p>
          <p className="sc-nama">{d.tamu}</p>
          <p>
            Dengan surat ini kami ingin berbagi kabar bahagia. Kami akan menyatukan dua nama dalam satu ikatan suci.
            Kehadiran dan doa Anda akan menjadi tinta terindah dalam lembaran baru kami.
          </p>
        </div>
      </div>
    </section>
  );
}
