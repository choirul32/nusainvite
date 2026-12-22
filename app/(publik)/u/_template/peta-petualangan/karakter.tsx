'use client';

import { useState, type CSSProperties } from 'react';
import type { DataOrang } from '../popup-jawa/tipe';
import type { InfoStage } from './data';
import Lightbox from './lightbox';
import { Ikon, Stage } from './umum';

/* Stage Karakter: kartu kedua mempelai. Kelas dan statistik sengaja netral dan sama kuat
   (tidak ada kolomnya di dasbor). Tanpa foto, avatar memakai inisial. */

const KELAS = [
  { nama: 'Penjelajah', stat: [['Kesetiaan', 100], ['Kesabaran', 99]] },
  { nama: 'Navigator', stat: [['Kasih sayang', 100], ['Kesabaran', 99]] },
] as const;

export default function Karakter({ info, orang }: { info: InfoStage; orang: [DataOrang, DataOrang] }) {
  const [ke, setKe] = useState<number | null>(null);
  const foto = orang.flatMap((o, i) => (o.foto ? [{ src: o.foto, alt: `Foto ${o.nama}`, judul: o.nama, ket: KELAS[i].nama }] : []));
  return (
    <Stage info={info} kicker="Party" judul="Dua Karakter Utama" lencana="Co-op">
      <p className="pt-pengantar">Dengan memohon rahmat Tuhan Yang Maha Esa, dua petualang ini siap membentuk keluarga baru.</p>
      <div className="pt-karakter">
        {orang.map((o, i) => (
          <article className="pt-kartu-kar" key={i}>
            {o.foto ? (
              <button className="pt-avatar" type="button" aria-label={`Perbesar foto ${o.nama}`} onClick={() => setKe(foto.findIndex((f) => f.src === o.foto))}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={o.foto} alt="" loading="lazy" />
              </button>
            ) : <div className="pt-avatar pt-avatar-inisial" aria-hidden="true">{o.inisial}</div>}
            <div>
              <p className="pt-kelas">{KELAS[i].nama}</p>
              <h3>{o.nama}</h3>
              {o.ortu ? <p>{o.ortu}</p> : null}
              <div className="pt-statistik" aria-hidden="true">
                {KELAS[i].stat.map(([nama, n]) => <div className="pt-stat" key={nama}>{nama}<b style={{ '--n': `${n}%` } as CSSProperties} /></div>)}
              </div>
              {o.ig ? (
                <a className="pt-ig" href={`https://instagram.com/${o.ig}`} target="_blank" rel="noopener noreferrer"><Ikon id="ig" />@{o.ig}</a>
              ) : null}
            </div>
          </article>
        ))}
      </div>
      <Lightbox foto={foto} ke={ke} onKe={setKe} />
    </Stage>
  );
}
