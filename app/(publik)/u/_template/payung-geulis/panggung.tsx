/* eslint-disable @next/next/no-img-element */
import type { CSSProperties } from 'react';
import Rumpun from '../adat/rumpun';
import { ukur } from '../adat/umum';
import type { DataJudul } from '../popup-jawa/tipe';
import { BUKIT, DEPAN, PAYUNG, POJOK_KANAN, POJOK_KIRI, SAMPING } from './aset';
import { Sembur } from './pulau';

/* Panggung pembuka sekaligus sampul. Gaya dasarnya adalah keadaan akhir; animasi di gerak.css hanya
   mengatur keadaan sebelumnya, jadi tombol Lewati cukup melepas kelas animasi. */

export type FotoPanggung = { potong: [string, string] | null; biasa: string | null; inisial: string };

export default function Panggung({ judul, foto }: { judul: DataJudul; foto: FotoPanggung }) {
  const nama = `${judul.nama1} ${judul.nama2}`;
  return (
    <section className="ad-panggung pg-panggung" aria-label="Sampul undangan">
      <div className="pg-tutup" aria-hidden="true">
        <Rumpun helai={POJOK_KIRI} kelas="pg-pojok pg-pojok-1" />
        <Rumpun helai={POJOK_KANAN} kelas="pg-pojok pg-pojok-2" />
      </div>
      <div className="pg-dunia" aria-hidden="true">
        {[0, 1, 1, 0].map((s, i) => (
          <i key={i} className={`pg-kecil pg-kecil-${i + 1}`}><img src={SAMPING[s].src} alt="" width={SAMPING[s].w} height={SAMPING[s].h} draggable={false} /></i>
        ))}
      </div>
      <div className="pg-adegan pg-belakang" aria-hidden="true"><img className="pg-bukit" src={BUKIT.src} alt="" width={BUKIT.w} height={BUKIT.h} draggable={false} /></div>
      <div className="pg-letak pg-payung" aria-hidden="true"><img src={PAYUNG.merah.src} alt="" width={960} height={960} decoding="sync" draggable={false} /></div>
      {foto.potong ? null : (
        <div className="pg-letak pg-lingkar">
          {foto.biasa ? <img src={foto.biasa} alt={`Foto ${judul.nama1} dan ${judul.nama2}`} draggable={false} /> : <span aria-hidden="true">{foto.inisial.replace('·', '&')}</span>}
        </div>
      )}
      <div className="pg-adegan">
        {foto.potong ? (
          <div className="pg-mempelai">
            <img src={foto.potong[1]} alt={judul.nama2} draggable={false} />
            <img src={foto.potong[0]} alt={judul.nama1} draggable={false} />
          </div>
        ) : null}
        <Rumpun helai={DEPAN} kelas="pg-depan ad-nanti" jeda={45} />
      </div>
      <Sembur />
      <div className="pg-papan">
        <h1 style={{ ...ukur(nama), '--panjang': nama.length } as CSSProperties}>
          <span>{judul.nama1}</span> <span className="pg-dan">&amp;</span> <span>{judul.nama2}</span>
        </h1>
        {judul.tanggal ? <p>{judul.tanggal}</p> : null}
        <svg className="pg-gulir" viewBox="0 0 22 12" aria-hidden="true"><path d="M2 2l9 8 9-8" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" /></svg>
      </div>
    </section>
  );
}
