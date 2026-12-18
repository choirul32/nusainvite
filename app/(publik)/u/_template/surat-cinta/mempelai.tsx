import { Kepala, Ikon } from './umum';
import Polaroid, { type DataPolaroid } from './polaroid';

/* Mempelai: dua polaroid foto asli (ketuk untuk membaca catatan di baliknya) + profil singkat. */

export type DataOrang = {
  polaroid: DataPolaroid;
  label: string;
  nama: string;
  ortu: string;
  /** Akun Instagram tanpa "@"; '' bila kosong. */
  ig: string;
};

export default function Mempelai({ orang }: { orang: [DataOrang, DataOrang] }) {
  return (
    <section className="sc-kertas sc-m-kiri" style={{ ['--r' as string]: '.8deg' }}>
      <div className="sc-isi sc-blush">
        <Kepala label="Dua Hati, Satu Janji" judul="Mempelai" />
        <p className="sc-pengantar sc-muncul">
          Dengan penuh rasa syukur, kami mengabarkan ikatan suci putra-putri kami:
        </p>
        <p className="sc-petunjuk-kecil sc-muncul">Ketuk foto untuk membaca catatan di baliknya</p>
        <div className="sc-mempelai">
          {orang.map((o, i) => (
            <div key={i} className="sc-mempelai-satu">
              <Polaroid d={o.polaroid} />
              <div className="sc-profil sc-muncul">
                <small>{o.label}</small>
                <h3>{o.nama}</h3>
                {o.ortu ? <p>{o.ortu}</p> : null}
                {o.ig ? (
                  <a className="sc-ig" href={`https://instagram.com/${o.ig}`} target="_blank" rel="noopener noreferrer">
                    <Ikon id="ig" />{o.ig}
                  </a>
                ) : null}
              </div>
              {i === 0 ? <div className="sc-dan sc-muncul" aria-hidden="true">&amp;</div> : null}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
