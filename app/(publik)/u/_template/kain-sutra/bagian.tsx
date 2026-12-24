/* eslint-disable @next/next/no-img-element */
import type { CSSProperties } from 'react';
import { CatatanAcara, FotoOrang, TautanAcara, TeksOrang, TeksSesi } from '../adat/umum';
import type { DataAcara, DataKisah, DataOrang } from '../popup-jawa/tipe';
import { MUTIARA, PITA } from './aset';
import { Benang, Singkap } from './pulau';

export const Butir = ({ kelas = '' }: { kelas?: string }) => <img className={`ks-butir ${kelas}`} src={MUTIARA.src} alt="" width={MUTIARA.w} height={MUTIARA.h} loading="lazy" draggable={false} />;

/** Potongan kain miring berenda dan sulaman panjang di belakang isi; berganti sisi tiap bagian. */
export const Hias = ({ ke }: { ke: number }) => <div className={`ks-hias ks-hias-${ke % 2 ? 'b' : 'a'}`} aria-hidden="true"><i className="ks-potong" /><i className="ks-sulur" /></div>;

/** Potret besar di balik kain; yang kedua bergeser ke sisi lain. */
export function Mempelai({ d }: { d: DataOrang[] }) {
  return (
    <div className="ks-mempelai">
      {d.map((o, i) => (
        <article key={i}>
          <Singkap kelas="ks-potret" arah={i ? -1 : 1}><FotoOrang o={o} /></Singkap>
          <TeksOrang o={o} />
        </article>
      ))}
    </div>
  );
}

/** Tiap sesi selembar kartu kertas tebal yang digantung pita. */
export function Acara({ d }: { d: DataAcara }) {
  return (
    <>
      <ul className="ks-acara">
        {d.sesi.map((s) => (
          <li key={s.id} className="ad-muncul">
            <img src={PITA.src} alt="" width={PITA.w} height={PITA.h} loading="lazy" draggable={false} />
            <div><TeksSesi s={s} /></div>
          </li>
        ))}
      </ul>
      <TautanAcara d={d} />
      <CatatanAcara d={d} />
    </>
  );
}

/** Kisah dijahit: benang turun mengikuti guliran dan berhenti di tiap mutiara. */
export function Kisah({ kisah }: { kisah: DataKisah[] }) {
  return (
    <Benang>
      {kisah.map((k, i) => (
        <li key={i} className="ad-muncul" style={{ '--i': i } as CSSProperties}>
          <Butir />
          {k.tahun ? <p className="ks-tahun">{k.tahun}</p> : null}
          <h3>{k.judul}</h3>
          {k.teks ? <p>{k.teks}</p> : null}
        </li>
      ))}
    </Benang>
  );
}
