/* eslint-disable @next/next/no-img-element */
import type { CSSProperties } from 'react';
import HujanBunga from '../adat/hujan-bunga';
import Rumpun from '../adat/rumpun';
import { ukur } from '../adat/umum';
import type { DataJudul } from '../popup-jawa/tipe';
import { BUKIT, DEPAN, KUPU, RUMAH, SUDUT, TABUR, UNTAIAN } from './aset';
import Mahkota from './mahkota';

/* Panggung pembuka sekaligus sampul: suntiang mengembang di belakang kedua mempelai, rumah gadang dan
   marawa naik di belakangnya. Gaya dasar = keadaan akhir; gerak.css mengatur keadaan sebelumnya. */

export type FotoPanggung = { potong: [string, string] | null; biasa: string | null; inisial: string };

/** Umbul-umbul marawa: potongan mendatar yang bergeser bergiliran sehingga kainnya tampak berkibar. */
export function Marawa({ kelas = '' }: { kelas?: string }) {
  return <div className={`mn-marawa ${kelas}`} aria-hidden="true">{Array.from({ length: 14 }, (_, i) => <i key={i} style={{ '--n': i } as CSSProperties} />)}</div>;
}

/** Kupu-kupu emas; terbang berkeliling dengan sayap mengepak. */
export function Kupu({ n }: { n: number }) {
  return (
    <span className={`mn-kupu mn-kupu-${n}`} aria-hidden="true"><b>
      <i style={{ backgroundImage: `url(${KUPU.src})` }} /><i style={{ backgroundImage: `url(${KUPU.src})` }} />
    </b></span>
  );
}

export default function Panggung({ judul, foto }: { judul: DataJudul; foto: FotoPanggung }) {
  const nama = `${judul.nama1} ${judul.nama2}`;
  return (
    <section className="ad-panggung mn-panggung" aria-label="Sampul undangan">
      <div className="mn-adegan mn-belakang" aria-hidden="true">
        <img className="mn-bukit" src={BUKIT.src} alt="" width={BUKIT.w} height={BUKIT.h} draggable={false} />
        <Marawa /><Marawa kelas="mn-marawa-kanan" />
        <img className="mn-rumah" src={RUMAH.src} alt="" width={RUMAH.w} height={RUMAH.h} draggable={false} />
      </div>
      <img className="mn-untaian" src={UNTAIAN.src} alt="" width={UNTAIAN.w} height={UNTAIAN.h} draggable={false} />
      <Mahkota />
      <div className="mn-adegan">
        {foto.potong ? (
          <div className="mn-mempelai">
            <img src={foto.potong[1]} alt={judul.nama2} draggable={false} />
            <img src={foto.potong[0]} alt={judul.nama1} draggable={false} />
          </div>
        ) : (
          <div className="mn-bingkai">
            {foto.biasa ? <img src={foto.biasa} alt={`Foto ${judul.nama1} dan ${judul.nama2}`} draggable={false} /> : <span className="mn-emas" aria-hidden="true">{foto.inisial.replace('·', '&')}</span>}
          </div>
        )}
        <Rumpun helai={DEPAN} kelas="mn-depan ad-nanti" jeda={40} />
      </div>
      <img className="mn-sudut" src={SUDUT.src} alt="" width={SUDUT.w} height={SUDUT.h} draggable={false} aria-hidden="true" />
      <img className="mn-sudut mn-sudut-kanan" src={SUDUT.src} alt="" width={SUDUT.w} height={SUDUT.h} draggable={false} aria-hidden="true" />
      <HujanBunga butir={TABUR} jumlah={10} turun={[28, 56]} mulai="main" />
      <Kupu n={1} /><Kupu n={2} />
      <div className="mn-papan">
        <h1 style={{ ...ukur(nama), '--panjang': nama.length } as CSSProperties}>
          <span className="mn-emas">{judul.nama1}</span> <span className="mn-dan">&amp;</span> <span className="mn-emas">{judul.nama2}</span>
        </h1>
        {judul.tanggal ? <p>{judul.tanggal}</p> : null}
        <svg className="mn-gulir" viewBox="0 0 22 12" aria-hidden="true"><path d="M2 2l9 8 9-8" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" /></svg>
      </div>
    </section>
  );
}
