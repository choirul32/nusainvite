import type { DataOrang } from './tipe';
import { Ikon, gaya } from './umum';

/* Mempelai dan orang tua. Tanpa foto, bingkai berisi huruf awal nama. Isi dirender sebagai teks. */

function Orang({ o, d }: { o: DataOrang; d: number }) {
  return (
    <div className="pj-mempelai pj-pop" style={gaya({ '--d': d })}>
      <div className="pj-bingkai">
        {o.foto ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={o.foto} alt={`Potret ${o.nama}`} loading="lazy" width={790} height={1200} />
        ) : (
          <span className="pj-inisial" aria-hidden="true">{o.inisial}</span>
        )}
      </div>
      <h3>{o.nama}</h3>
      {o.ortu ? <p>{o.ortu}</p> : null}
      {o.ig ? (
        <a className="pj-ig" href={`https://instagram.com/${encodeURIComponent(o.ig)}`} target="_blank" rel="noopener noreferrer">
          <Ikon id="ig" />@{o.ig}
        </a>
      ) : null}
    </div>
  );
}

export default function Mempelai({ orang }: { orang: [DataOrang, DataOrang] }) {
  return (
    <>
      <p className="pj-teks-tengah">Dengan memohon rahmat dan ridho Allah SWT, kami bermaksud menyelenggarakan pernikahan putra-putri kami:</p>
      <Orang o={orang[0]} d={0} />
      <p className="pj-dan pj-pop" style={gaya({ '--d': 1 })} aria-hidden="true">&amp;</p>
      <Orang o={orang[1]} d={2} />
    </>
  );
}
