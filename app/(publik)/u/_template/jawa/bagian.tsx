import type { CSSProperties, ReactNode } from 'react';
import type { DataAcara, DataJudul, DataKisah, DataKutipan, DataOrang, DataPenutup } from '../popup-jawa/tipe';
import { kataTerpanjang } from '../bunga/rangkai';
import TombolKalender from '../bunga/kalender';
import HitungMundur from '../HitungMundur';
import { Gambar } from './gambar';
import { PROSESI, type Kunci } from './prosesi';

/* Bagian statis Prosesi Jawa (server component). Isi dasbor selalu dirender sebagai teks. */

const ukur = (teks: string) => ({ '--kata': kataTerpanjang(teks) }) as CSSProperties;

type PropsBagian = { kunci: Kunci; judul: string; adegan?: ReactNode; children: ReactNode };

/** Satu prosesi: adegan bendanya, judul bagian, makna prosesi, lalu isi undangan. */
export function Bagian({ kunci, judul, adegan, children }: PropsBagian) {
  const p = PROSESI[kunci];
  return (
    <section className={`pr-bagian pr-${kunci}`} id={`pr-${kunci}`} aria-labelledby={`pr-j-${kunci}`}>
      <div className="pr-kolom">
        {adegan ? <div className="pr-adegan" aria-hidden="true">{adegan}</div> : null}
        <div className="pr-kepala">
          <h2 id={`pr-j-${kunci}`}>{judul}</h2>
          <p><b>{p.nama}.</b> {p.makna}</p>
        </div>
        {children}
      </div>
    </section>
  );
}

export function Sampul({ d }: { d: DataJudul }) {
  return (
    <header className="pr-sampul">
      <div className="pr-sampul-teks">
        <p>{d.tagline}</p>
        <h1 style={ukur(`${d.nama1} ${d.nama2}`)}>{d.nama1} <span>&amp;</span> {d.nama2}</h1>
        {d.tanggal ? <p className="pr-tanggal">{d.tanggal}</p> : null}
        <p className="pr-ajakan">Gulir ke bawah dan ikuti prosesinya, dari siraman sampai sungkeman.</p>
      </div>
    </header>
  );
}

export function Kutipan({ d }: { d: DataKutipan }) {
  return (
    <section className="pr-kutipan" aria-label="Kutipan">
      <blockquote><p>{d.teks}</p>{d.sumber ? <cite>{d.sumber}</cite> : null}</blockquote>
    </section>
  );
}

/** Kendi menuang air ke bokor; alirannya digambar lewat stroke-dashoffset. */
export function AdeganSiraman() {
  return (
    <>
      <svg className="pr-air" viewBox="0 0 360 320">
        <path d="M170 134C152 138 141 162 138 214" /><path d="M175 140C160 146 151 168 149 216" />
      </svg>
      <Gambar nama="kendi" kelas="pr-kendi" />
      <Gambar nama="bokor" kelas="pr-bokor" />
    </>
  );
}

export function Mempelai({ orang, panggilan }: { orang: [DataOrang, DataOrang]; panggilan: [string, string] }) {
  return (
    <div className="pr-pasangan">
      {orang.map((o, i) => (
        <article key={i} className="pr-orang">
          {o.foto ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={o.foto} alt={`Potret ${o.nama}`} loading="lazy" />
          ) : <span className="pr-inisial" aria-hidden="true">{panggilan[i].trim().charAt(0).toUpperCase()}</span>}
          <h3>{o.nama}</h3>
          {o.ortu ? <p>{o.ortu}</p> : null}
          {o.ig ? <a href={`https://instagram.com/${encodeURIComponent(o.ig)}`} target="_blank" rel="noopener noreferrer">@{o.ig}</a> : null}
        </article>
      ))}
    </div>
  );
}

/* Letak bintang (persen) di langit di atas judul. */
const BINTANG = [[12, 42, 26], [36, 8, 16], [64, 30, 20], [86, 4, 28], [25, 78, 14], [78, 72, 16], [49, 55, 30]];

export function Midodareni({ target, label }: { target: string; label: string }) {
  return (
    <>
      <div className="pr-langit" aria-hidden="true">
        {BINTANG.map(([x, y, u], i) => (
          <svg key={i} viewBox="-12 -12 24 24" style={{ left: `${x}%`, top: `${y}%`, width: u, '--i': i } as CSSProperties}>
            {[0, 45, 90, 135, 180, 225, 270, 315].map((s) => <path key={s} d="M0-2.5C2-5 1.6-9 0-11.5C-1.6-9-2-5 0-2.5Z" transform={`rotate(${s})`} />)}
            <circle r="1.7" />
          </svg>
        ))}
      </div>
      <div className="pr-menanti">
        <Gambar nama="kembar-mayang" kelas="pr-mayang" />
        <HitungMundur target={target} label={label} />
        <Gambar nama="kembar-mayang" kelas="pr-mayang" />
      </div>
    </>
  );
}

export function Acara({ d }: { d: DataAcara }) {
  return (
    <>
      <ul className="pr-sesi">
        {d.sesi.map((s) => (
          <li key={s.id}>
            <h3>{s.nama}</h3>
            <p className="pr-jam">{s.jam}</p>
            <p>{s.tanggal}</p>
            {s.lokasi ? <p>{s.lokasi}</p> : null}
            <TombolKalender s={s} kelas="pr-tautan" kelasGalat="pr-status pr-galat" />
          </li>
        ))}
      </ul>
      {d.mapsUrl || d.liveUrl ? (
        <div className="pr-baris">
          {d.mapsUrl ? <a className="pr-tombol pr-utama" href={d.mapsUrl} target="_blank" rel="noopener noreferrer">Buka peta</a> : null}
          {d.liveUrl ? <a className="pr-tombol" href={d.liveUrl} target="_blank" rel="noopener noreferrer">Tonton siaran langsung</a> : null}
        </div>
      ) : null}
      {d.dresscode || d.catatan.length > 0 ? (
        <dl className="pr-catatan">
          {d.dresscode ? <><dt>Busana</dt><dd>{d.dresscode}</dd></> : null}
          {d.catatan.length > 0 ? <><dt>Catatan</dt>{d.catatan.map((c) => <dd key={c}>{c}</dd>)}</> : null}
        </dl>
      ) : null}
    </>
  );
}

export function Kisah({ kisah }: { kisah: DataKisah[] }) {
  return (
    <ol className="pr-momen">
      {kisah.map((k, i) => (
        <li key={i}>
          {k.tahun ? <p className="pr-tahun">{k.tahun}</p> : null}
          <h3>{k.judul}</h3>
          {k.teks ? <p>{k.teks}</p> : null}
        </li>
      ))}
    </ol>
  );
}

export function Penutup({ d }: { d: DataPenutup }) {
  return (
    <section className="pr-bagian pr-penutup" aria-labelledby="pr-j-penutup">
      <div className="pr-kolom">
        <h2 id="pr-j-penutup">Matur nuwun</h2>
        <p className="pr-kalimat">{d.kalimat}</p>
        <p className="pr-tanda" style={ukur(d.pasangan)}>{d.pasangan}</p>
        {d.turut.length > 0 ? (
          <div className="pr-turut"><h3>Turut mengundang</h3><ul>{d.turut.map((t, i) => <li key={i}>{t}</li>)}</ul></div>
        ) : null}
      </div>
    </section>
  );
}
