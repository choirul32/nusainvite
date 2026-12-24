/* eslint-disable @next/next/no-img-element */
import type { CSSProperties } from 'react';
import type { DataJudul } from '../popup-jawa/tipe';
import type { Adat } from './adat';
import { garis, jeda, pucukRebung } from './motif';
import Pita from './pita';

/* Panggung pembuka sekaligus sampul undangan. Gaya dasarnya adalah keadaan AKHIR (mempelai berdiri di
   bawah siger); animasi di gerak.css hanya mengatur keadaan sebelumnya. Karena itu tombol Lewati cukup
   melepas kelas animasi. */

export type FotoPanggung = { potong: [string, string] | null; biasa: string | null; inisial: string };

const TEPI = [...pucukRebung(12), ...garis(2), ...jeda(1), ...garis(1, 'r')];
const SERPIH = Array.from({ length: 44 }, (_, i) => ({
  '--x': `${(i * 37 + 11) % 100}%`, '--tunda': `${(i * 173) % 1900}ms`, '--lama': `${2100 + ((i * 311) % 1300)}ms`,
  '--geser': `${((i * 53) % 90) - 45}px`, '--ukuran': `${6 + (i % 4) * 3}px`,
}) as CSSProperties);

export default function Panggung({ adat, judul, foto }: { adat: Adat; judul: DataJudul; foto: FotoPanggung }) {
  const kata = Math.max(6, ...`${judul.nama1} ${judul.nama2}`.split(/\s+/).map((k) => k.length));
  return (
    <section className={`lp-panggung${foto.potong ? '' : ' lp-berbingkai'}`} aria-label="Sampul undangan">
      <div className="lp-langit" aria-hidden="true"><i className="lp-sinar" /><i className="lp-kilat" /></div>
      <div className="lp-adegan">
        {adat.payung.map((p, i) => (
          <div key={p.src} className={`lp-payung lp-payung-${i + 1}`} aria-hidden="true"><img src={p.src} alt="" width={p.w} height={p.h} draggable={false} /></div>
        ))}
        <div className="lp-siger" aria-hidden="true">
          <img src={adat.siger.src} alt="" width={adat.siger.w} height={adat.siger.h} draggable={false} />
          <img className="lp-terang" src={adat.siger.src} alt="" width={adat.siger.w} height={adat.siger.h} draggable={false} />
        </div>
        {[3, 4, 1, 2].map((n) => (
          <div key={n} className={`lp-penari lp-penari-${n}`} aria-hidden="true">
            <div>{adat.penari.map((p) => <img key={p.src} src={p.src} alt="" width={p.w} height={p.h} draggable={false} />)}</div>
          </div>
        ))}
        {foto.potong ? (
          <div className="lp-mempelai">
            <img src={foto.potong[1]} alt={judul.nama2} draggable={false} />
            <img src={foto.potong[0]} alt={judul.nama1} draggable={false} />
          </div>
        ) : (
          <div className="lp-bingkai">
            {foto.biasa ? <img src={foto.biasa} alt={`Foto ${judul.nama1} dan ${judul.nama2}`} draggable={false} /> : <span aria-hidden="true">{foto.inisial}</span>}
          </div>
        )}
        <div className="lp-serpihan" aria-hidden="true">{SERPIH.map((s, i) => <i key={i} style={s} />)}</div>
      </div>
      <div className="lp-papan">
        <Pita motif={TEPI} sel={3} kelas="lp-tepi" />
        <h1 style={{ '--kata': kata } as CSSProperties}>
          <span className="lp-nama">{judul.nama1}</span> <span className="lp-dan">&amp;</span> <span className="lp-nama">{judul.nama2}</span>
        </h1>
        {judul.tanggal ? <p className="lp-tanggal">{judul.tanggal}</p> : null}
        <svg className="lp-gulir" viewBox="0 0 22 12" aria-hidden="true"><path d="M2 2l9 8 9-8" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" /></svg>
      </div>
    </section>
  );
}
