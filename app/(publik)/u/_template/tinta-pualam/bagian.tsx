/* eslint-disable @next/next/no-img-element */
import { CatatanAcara, FotoOrang, Kutipan, TautanAcara, TeksOrang, TeksSesi } from '../adat/umum';
import type { DataAcara, DataKutipan, DataOrang } from '../popup-jawa/tipe';
import { MEJA, SUSUN } from './aset';
import { Kertas, Potret } from './pulau';
import type { NamaPalet, NamaPola } from './resep';

/** Lembar-lembar marmer bersepuh emas di belakang mempelai. */
export const Susunan = () => <img className="tp-susun" src={SUSUN.src} alt="" width={SUSUN.w} height={SUSUN.h} draggable={false} />;
/** Kertas krem yang disobek; nama mempelai tercetak di atasnya. */
export const Sobekan = () => <i className="tp-sobekan" aria-hidden="true" />;

export function HalamanJudul({ d }: { d: DataKutipan }) {
  return <div className="tp-lembar tp-petikan ad-m"><Kutipan d={d} /></div>;
}

export function Mempelai({ d }: { d: DataOrang[] }) {
  return (
    <div className="tp-mempelai">
      {d.map((o, i) => <article key={i} className="ad-muncul"><Potret nama={o.nama} mulai={i}><FotoOrang o={o} /></Potret><TeksOrang o={o} /></article>)}
    </div>
  );
}

const PUNGGUNG: [NamaPola, NamaPalet][] = [['halus', 'bata'], ['bulu', 'nila'], ['zigzag', 'lumut']];
/** Tiap sesi sebuah buku kecil: punggung marmer, sudut kulit bercetak emas, sampul polos berisi waktu dan tempat. */
export function Acara({ d }: { d: DataAcara }) {
  return (
    <>
      <ul className="tp-buku">
        {d.sesi.map((s, i) => (
          <li key={s.id} className="ad-muncul">
            <span className="tp-punggung"><Kertas pola={PUNGGUNG[i % 3][0]} palet={PUNGGUNG[i % 3][1]} benih={i + 7} besar={0.85} /></span>
            <div className="tp-muka"><TeksSesi s={s} /></div>
          </li>
        ))}
      </ul>
      <div className="tp-lembar tp-lanjut"><TautanAcara d={d} /><CatatanAcara d={d} /></div>
    </>
  );
}

export const Bengkel = () => <div className="tp-bengkel" aria-hidden="true"><img src={MEJA.src} alt="" width={MEJA.w} height={MEJA.h} loading="lazy" draggable={false} /></div>;
