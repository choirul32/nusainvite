import type { DataKutipan, DataOrang } from '../popup-jawa/tipe';
import Bab from './bab';
import { GODHONG } from './panggung';

/* "Lakon utama": kutipan (bila ada) dan dua potret berbingkai daun gunungan. Foto unggahan diberi
   filter duotone sogan (#pw-sogan) supaya sewarna kelir; tanpa foto, bingkai berisi huruf awal. */

function Potret({ o }: { o: DataOrang }) {
  return (
    <article>
      <svg viewBox="0 0 400 440" role="img" aria-label={`Potret ${o.nama}`}>
        <g clipPath="url(#pw-godhong)">
          <rect width="400" height="440" fill="#2c1208" />
          {o.foto ? (
            /* Rata atas mulai y=80: wajah jatuh di bagian daun yang lebar, bukan di ujungnya. */
            <image href={o.foto} x="0" y="80" width="400" height="360" preserveAspectRatio="xMidYMin slice" filter="url(#pw-sogan)" />
          ) : (
            <text x="200" y="300" textAnchor="middle" className="pw-inisial">{o.inisial}</text>
          )}
        </g>
        <path d={GODHONG} fill="none" stroke="#f0ae45" strokeWidth="5" strokeLinejoin="round" />
      </svg>
      <h3>{o.nama}</h3>
      {o.ortu ? <p>{o.ortu}</p> : null}
      {o.ig ? (
        <a href={`https://instagram.com/${encodeURIComponent(o.ig)}`} target="_blank" rel="noopener noreferrer">@{o.ig}</a>
      ) : null}
    </article>
  );
}

type Props = { orang: [DataOrang, DataOrang]; kutipan: DataKutipan | null; tamu: string };

export default function Mempelai({ orang, kutipan, tamu }: Props) {
  return (
    <Bab
      id="mempelai" judul="Lakon utama"
      pengantar={<>Dengan penuh sukacita, kami mengundang <b>{tamu}</b> untuk menyaksikan pernikahan kami.</>}
    >
      {kutipan ? (
        <blockquote className="pw-kutipan">
          <p>“{kutipan.teks}”</p>
          {kutipan.sumber ? <cite>{kutipan.sumber}</cite> : null}
        </blockquote>
      ) : null}
      <div className="pw-lakon2">
        <Potret o={orang[0]} />
        <Potret o={orang[1]} />
      </div>
    </Bab>
  );
}
