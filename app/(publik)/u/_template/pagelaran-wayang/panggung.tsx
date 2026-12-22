import type { CSSProperties } from 'react';
import type { Babak, DataPanggung } from './data';
import type { DataJudul } from '../popup-jawa/tipe';
import { PRIA, WANITA } from './ringgit';
import TombolKalender from './kalender';
import Penggerak from './penggerak';

/* Panggung pagelaran (#pw-lakon, kelir menempel di layar): gunungan menyibak, nama mempelai,
   empat keterangan babak, hujan + payung, melati, lalu senja dan pendopo berlentera dengan
   ringkasan acara. Markup dirender di server; Penggerak (klien) menggerakkannya mengikuti gulir. */

const G = '/pagelaran-wayang/gambar';

/** Definisi SVG bersama: gunungan, pendopo, pola kober, cahaya lentera, potongan potret, filter sogan. */
export function DefinisiSvg() {
  return (
    <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true">
      <defs>
        <pattern id="pw-kb" width="44" height="34" patternUnits="userSpaceOnUse">
          <path d="M0 0H44V12Q33 34 22 34Q11 34 0 12z" fill="#1d0a04" />
          <path d="M4 12Q13 27 22 27Q31 27 40 12" fill="none" stroke="#a83a14" strokeWidth="2.5" />
          <circle cx="22" cy="13" r="3.5" fill="#f0ae45" />
        </pattern>
        <radialGradient id="pw-sn"><stop stopColor="#ffc45e" stopOpacity=".85" /><stop offset="1" stopColor="#ffb13d" stopOpacity="0" /></radialGradient>
        <clipPath id="pw-godhong"><path d={GODHONG} /></clipPath>
        {/* Duotone sogan: hitam putih lalu dipetakan #1d0a04 -> #b8692c -> #fff0cf. */}
        <filter id="pw-sogan" colorInterpolationFilters="sRGB">
          <feColorMatrix type="saturate" values="0" />
          <feComponentTransfer>
            <feFuncR type="table" tableValues="0.114 0.722 1" />
            <feFuncG type="table" tableValues="0.039 0.412 0.941" />
            <feFuncB type="table" tableValues="0.016 0.173 0.812" />
          </feComponentTransfer>
        </filter>
      </defs>
      <symbol id="pw-gunungan" viewBox="0 0 400 640">
        <path d="M196 500h8l-2 140h-4z" fill="#1d0a04" />
        <image href={`${G}/gunungan.webp`} x="34.5" y="0" width="331" height="540" preserveAspectRatio="xMidYMid meet" />
      </symbol>
    </svg>
  );
}

export const GODHONG = 'M200 0C206 52 246 92 292 152C334 206 372 262 372 338C372 396 338 424 308 432H92C62 424 28 396 28 338C28 262 66 206 108 152C154 92 194 52 200 0z';

const LX = [130, 240, 344, 456, 560, 666];

function Lentera() {
  return (
    <g id="pw-lentera">
      {LX.map((x, i) => {
        const y = 330 + (i % 2) * 16;
        return (
          <g key={x}>
            <path d={`M${x} 286V${y - 14}`} stroke="#1d0a04" strokeWidth="2.5" />
            <g className="pw-nyala" opacity="0">
              <circle cx={x} cy={y} r="46" fill="url(#pw-sn)" />
              <ellipse cx={x} cy={y} rx="13" ry="16" fill="#ffe9b5" />
            </g>
            <path d={`M${x - 9} ${y - 15}h18M${x - 9} ${y + 15}h18M${x} ${y - 15}v30`} stroke="#1d0a04" strokeWidth="3" />
          </g>
        );
      })}
    </g>
  );
}

const gaya = (o: Record<string, string | number>) => o as CSSProperties;

function Hujan() {
  return (
    <div className="pw-udan" id="pw-udan" aria-hidden="true">
      {Array.from({ length: 26 }, (_, i) => <i key={i} style={{ left: `${(i * 37) % 108}%`, animationDelay: `${-((i * 13) % 75) / 100}s` }} />)}
    </div>
  );
}

function Melati() {
  return (
    <div className="pw-melati" id="pw-melati" aria-hidden="true">
      {Array.from({ length: 18 }, (_, i) => (
        <i key={i} style={gaya({ left: `${((i * 29) % 100) - 4}%`, animationDelay: `${-((i * 17) % 60) / 10}s`, scale: 0.7 + (i % 4) * 0.15 })} />
      ))}
    </div>
  );
}

function Acara({ d, judul }: { d: DataPanggung | null; judul: DataJudul }) {
  if (!d) {
    return (
      <div className="pw-teks pw-acara" id="pw-acara">
        <h2>{judul.nama1} &amp; {judul.nama2}</h2>
        <p>Waktu dan tempat akan dikabarkan.</p>
      </div>
    );
  }
  return (
    <div className="pw-teks pw-acara" id="pw-acara">
      <h2>{d.hari}</h2>
      <div className="pw-waktu">
        {d.waktu.map((w) => (
          <div key={`${w.nama}-${w.jam}`}><h3>{w.nama}</h3><b>{w.jam}</b>{w.tanggal ? <small>{w.tanggal}</small> : null}</div>
        ))}
      </div>
      <p>{d.lokasi ? `${d.lokasi}. ` : ''}Waktu dalam {d.zona}.</p>
      <div className="pw-aksi">
        {d.peta ? <a className="pw-tbl" href={d.peta} target="_blank" rel="noopener noreferrer">Buka peta</a> : null}
        {d.kalender ? <TombolKalender s={d.kalender} /> : null}
      </div>
    </div>
  );
}

type Props = { judul: DataJudul; babak: Babak[]; acara: DataPanggung | null };

export default function Panggung({ judul, babak, acara }: Props) {
  return (
    <div id="pw-lakon" className="pw-lakon">
      <div id="pw-kelir" className="pw-kelir">
        <div className="pw-sorot" /><div className="pw-surup pw-senja" id="pw-senja" /><div className="pw-surup" id="pw-surup" />
        <svg className="pw-ringgit" id="pw-pdp" viewBox="0 0 800 500" aria-hidden="true">
          <image href={`${G}/pendopo.webp`} x="0" y="10" width="800" height="490" preserveAspectRatio="xMidYMax meet" />
          <Lentera />
        </svg>
        <Hujan />
        <svg className="pw-ringgit" id="pw-pyg" viewBox="0 0 400 520" aria-hidden="true">
          <image href={`${G}/payung.webp`} x="18" y="0" width="364" height="520" preserveAspectRatio="xMidYMax meet" />
        </svg>
        <svg className="pw-ringgit pw-tokoh" id="pw-rp" viewBox="0 0 240 520" aria-hidden="true" dangerouslySetInnerHTML={{ __html: PRIA }} />
        <svg className="pw-ringgit pw-tokoh" id="pw-rw" viewBox="0 0 240 520" aria-hidden="true" dangerouslySetInnerHTML={{ __html: WANITA }} />

        <div className="pw-teks pw-asma" id="pw-asma">
          <p>{judul.tagline}</p>
          <h1 style={gaya({ '--n': Math.max(5, judul.nama1.length, judul.nama2.length) })}><span>{judul.nama1}</span><span className="pw-lan">lan</span><span>{judul.nama2}</span></h1>
        </div>
        {babak.map((b, i) => (
          <div key={i} className="pw-teks pw-crita" id={`pw-c${i + 1}`}>
            {b.tahun ? <small>{b.tahun}</small> : null}
            <h2>{b.judul}</h2>
            {b.teks ? <p>{b.teks}</p> : null}
          </div>
        ))}
        <Melati />
        <Acara d={acara} judul={judul} />

        <svg className="pw-ringgit" id="pw-gk" viewBox="0 0 400 640" aria-hidden="true"><use href="#pw-gunungan" /></svg>
        <svg className="pw-ringgit" id="pw-gt" viewBox="0 0 400 640" aria-hidden="true"><use href="#pw-gunungan" /></svg>
        <svg className="pw-kober" aria-hidden="true"><rect width="100%" height="34" fill="url(#pw-kb)" /></svg>
        <svg className="pw-blencong" viewBox="0 0 112 130" aria-hidden="true">
          <image href={`${G}/blencong.webp`} x="0" y="0" width="112" height="130" preserveAspectRatio="xMidYMin meet" />
          <g transform="translate(56 109) scale(.55) translate(-56 -94)">
            <g className="pw-api">
              <path d="M56 48C74 68 72 92 56 94C40 92 38 70 56 48z" fill="#fff" />
              <path d="M56 66C65 76 64 92 56 93C48 92 47 78 56 66z" fill="#ffb52e" />
            </g>
          </g>
        </svg>
        <div className="pw-debog" />
        <div className="pw-tuntun" id="pw-tuntun">
          <span>Geser ke atas untuk memulai</span><br />
          <button type="button" id="pw-langsung">Langsung ke jadwal</button>
        </div>
      </div>
      <Penggerak />
    </div>
  );
}
