/* eslint-disable @next/next/no-img-element */
import { CatatanAcara, FotoOrang, Kutipan, TautanAcara, TeksOrang, TeksSesi } from '../adat/umum';
import type { DataAcara, DataKutipan, DataOrang } from '../popup-jawa/tipe';
import { MEJA } from './aset';
import type { Isi } from './glasir';
import { Lempeng, Potret } from './pulau';

export const Petikan = ({ d }: { d: DataKutipan }) => <Lempeng benih={7} pojok={[['ki', 'koral'], ['kab', 'sulur']]} kelas="re-petikan"><Kutipan d={d} /></Lempeng>;

export function Mempelai({ d }: { d: DataOrang[] }) {
  return (
    <div className="re-mempelai">
      {d.map((o, i) => <article key={i}><Potret nama={o.nama} mulai={i}><FotoOrang o={o} /></Potret><TeksOrang o={o} /></article>)}
    </div>
  );
}

const POJOK: ['ka' | 'ki' | 'kab' | 'kib', Isi][][] = [[['ka', 'sulur'], ['kib', 'kisi']], [['ki', 'ombak'], ['kab', 'sulur']], [['ka', 'bambu'], ['kib', 'sulur']]];
/** Tiap sesi satu papan porselen utuh berisi waktu dan tempat. */
export function Acara({ d }: { d: DataAcara }) {
  return (
    <>
      <ul className="re-acara">
        {d.sesi.map((s, i) => <li key={s.id}><Lempeng benih={i * 4 + 11} pojok={POJOK[i % 3]}><TeksSesi s={s} /></Lempeng></li>)}
      </ul>
      {d.mapsUrl || d.liveUrl || d.dresscode || d.catatan.length ? <Lempeng benih={41} pojok={[['ka', 'kisi'], ['kib', 'awan']]} besar={52} kelas="re-lanjut"><TautanAcara d={d} /><CatatanAcara d={d} /></Lempeng> : null}
    </>
  );
}

export const Bengkel = () => <div className="re-bengkel" aria-hidden="true"><img src={MEJA.src} alt="" width={MEJA.w} height={MEJA.h} loading="lazy" draggable={false} /></div>;
