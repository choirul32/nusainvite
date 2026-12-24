/* eslint-disable @next/next/no-img-element */
import type { ReactNode } from 'react';
import { CatatanAcara, FotoOrang, Kutipan, TautanAcara, TeksOrang, TeksSesi } from '../adat/umum';
import type { DataAcara, DataKutipan, DataOrang } from '../popup-jawa/tipe';
import { MAHKOTA } from './aset';
import { Lantai, Papan } from './pulau';

type PropsTingkat = {
  kunci: string; /** 0 = lobi. */ lantai: number; dinding: 'onyx' | 'zamrud' | 'kenari' | 'gading' | 'mutiara' | 'fajar';
  judul?: string; mahkota?: 1 | 2 | 3; hias?: ReactNode; children: ReactNode;
};

/** Satu bagian = satu lantai: pelipit di atasnya, papan nama lantai, lalu isinya. */
export function Tingkat({ kunci, lantai, dinding, judul, mahkota = 1, hias, children }: PropsTingkat) {
  const m = MAHKOTA[mahkota - 1];
  return (
    <section className={`ad-bagian ad-b-${kunci} me-tingkat me-di-${dinding}`} aria-label={judul}>
      <i className="me-pelipit" aria-hidden="true" />
      {hias}
      <div className="ad-kolom">
        <header className={`me-rambu${judul ? '' : ' me-rambu-kecil'}`}>
          <img src={m.src} alt="" width={m.w} height={m.h} loading="lazy" draggable={false} />
          <div><p>{lantai ? `Lantai ${lantai}` : 'Lobi'}</p>{judul ? <h2 className="ad-judul">{judul}</h2> : null}</div>
        </header>
        {children}
      </div>
    </section>
  );
}

/** Pelat nama di kaki sampul. */
export const PelatNama = () => (
  <div className="me-pelat-nama" aria-hidden="true"><img src={MAHKOTA[1].src} alt="" width={MAHKOTA[1].w} height={MAHKOTA[1].h} draggable={false} /></div>
);

export const Petikan = ({ d }: { d: DataKutipan }) => <Lantai pintu="undak"><div className="me-kaca"><Kutipan d={d} /></div></Lantai>;

export function Mempelai({ d }: { d: DataOrang[] }) {
  return (
    <div className="me-mempelai">
      {d.map((o, i) => (
        <article key={i}>
          <Lantai pintu={i ? 'papirus' : 'merak'}><div className="me-foto"><FotoOrang o={o} /></div></Lantai>
          <Papan kelas="me-sambung"><TeksOrang o={o} /></Papan>
        </article>
      ))}
    </div>
  );
}

/** Papan petunjuk lantai: semua sesi di balik satu pintu. */
export function Acara({ d }: { d: DataAcara }) {
  return (
    <>
      <Lantai pintu="pancar"><ul className="me-acara">{d.sesi.map((s) => <li key={s.id}><TeksSesi s={s} /></li>)}</ul></Lantai>
      {d.mapsUrl || d.liveUrl || d.dresscode || d.catatan.length ? <Papan kelas="me-sambung me-lanjut"><TautanAcara d={d} /><CatatanAcara d={d} /></Papan> : null}
    </>
  );
}
