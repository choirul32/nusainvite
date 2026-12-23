import type { CSSProperties, ReactNode } from 'react';
import type { DataAcara, DataJudul, DataKisah, DataKutipan, DataOrang, DataPenutup } from '../popup-jawa/tipe';
import HitungMundur from '../HitungMundur';
import Buket from './buket';
import TombolKalender from './kalender';
import { berkas, BUNGA, kataTerpanjang, TINGGI_BERKAS, type Jenis } from './rangkai';

/* Bagian statis template Bunga (server component). Isi dasbor selalu dirender sebagai teks. */

const ukur = (teks: string) => ({ '--kata': kataTerpanjang(teks) }) as CSSProperties;

type PropsBagian = { kunci: string; bunga: Jenis; judul: string; kanan?: boolean; children: ReactNode };

/** Satu bagian: tangkai bunganya tumbuh melewati tepi atas, dengan label nama dan artinya. */
export function Bagian({ kunci, bunga, judul, kanan, children }: PropsBagian) {
  const b = BUNGA[bunga];
  return (
    <section className={`bk-bagian bk-${kunci}${kanan ? ' bk-kanan' : ''}`} id={`bk-${kunci}`} data-bunga={bunga} aria-labelledby={`bk-j-${kunci}`}>
      <div className="bk-kolom">
        <div className="bk-kepala">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="bk-hias" src={berkas(bunga)} alt="" width={b.lebar} height={TINGGI_BERKAS} loading="lazy" />
          <h2 id={`bk-j-${kunci}`}>{judul}</h2>
          <p className="bk-arti"><b>{b.nama}</b> {b.arti}</p>
        </div>
        {children}
      </div>
    </section>
  );
}

export function Sampul({ d }: { d: DataJudul }) {
  return (
    <header className="bk-sampul">
      <Buket ada={['eukaliptus']} kelas="bk-buket-sampul" />
      <div className="bk-sampul-teks">
        <p>{d.tagline}</p>
        <h1 style={ukur(`${d.nama1} ${d.nama2}`)}>{d.nama1} <span>&amp;</span> {d.nama2}</h1>
        {d.tanggal ? <p className="bk-tanggal">{d.tanggal}</p> : null}
        <p className="bk-ajakan">Rangkai buket ini bersama kami. Gulir untuk memetik bunganya.</p>
      </div>
    </header>
  );
}

export function Kutipan({ d }: { d: DataKutipan }) {
  return (
    <section className="bk-kutipan" aria-label="Kutipan">
      <blockquote>
        <p>{d.teks}</p>
        {d.sumber ? <cite>{d.sumber}</cite> : null}
      </blockquote>
    </section>
  );
}

export function Mempelai({ orang, panggilan }: { orang: [DataOrang, DataOrang]; panggilan: [string, string] }) {
  return (
    <div className="bk-pasangan">
      {orang.map((o, i) => (
        <article key={i} className="bk-orang">
          {o.foto ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={o.foto} alt={`Potret ${o.nama}`} loading="lazy" />
          ) : <span className="bk-inisial" aria-hidden="true">{panggilan[i].trim().charAt(0).toUpperCase()}</span>}
          <div>
            <h3>{o.nama}</h3>
            {o.ortu ? <p>{o.ortu}</p> : null}
            {o.ig ? <a href={`https://instagram.com/${encodeURIComponent(o.ig)}`} target="_blank" rel="noopener noreferrer">@{o.ig}</a> : null}
          </div>
        </article>
      ))}
    </div>
  );
}

export function Acara({ d, depan }: { d: DataAcara; depan: { mulai: string; nama: string } | null }) {
  return (
    <>
      {depan ? <HitungMundur target={depan.mulai} label={depan.nama} /> : null}
      <ul className="bk-sesi">
        {d.sesi.map((s) => (
          <li key={s.id}>
            <h3>{s.nama}</h3>
            <p className="bk-jam">{s.jam}</p>
            <p>{s.tanggal}</p>
            {s.lokasi ? <p>{s.lokasi}</p> : null}
            <TombolKalender s={s} />
          </li>
        ))}
      </ul>
      <div className="bk-baris">
        {d.mapsUrl ? <a className="bk-tombol bk-utama" href={d.mapsUrl} target="_blank" rel="noopener noreferrer">Buka peta</a> : null}
        {d.liveUrl ? <a className="bk-tombol" href={d.liveUrl} target="_blank" rel="noopener noreferrer">Tonton siaran langsung</a> : null}
      </div>
      {d.dresscode || d.catatan.length > 0 ? (
        <dl className="bk-catatan">
          {d.dresscode ? <><dt>Busana</dt><dd>{d.dresscode}</dd></> : null}
          {d.catatan.length > 0 ? <><dt>Catatan</dt>{d.catatan.map((c) => <dd key={c}>{c}</dd>)}</> : null}
        </dl>
      ) : null}
    </>
  );
}

export function Kisah({ kisah }: { kisah: DataKisah[] }) {
  return (
    <ol className="bk-kisah-daftar">
      {kisah.map((k, i) => (
        <li key={i}>
          <svg viewBox="0 0 40 24" aria-hidden="true"><path d="M0 12C8 0 26-2 40 6C32 22 14 26 0 12Z" fill="currentColor" /></svg>
          {k.tahun ? <p className="bk-tahun">{k.tahun}</p> : null}
          <h3>{k.judul}</h3>
          {k.teks ? <p>{k.teks}</p> : null}
        </li>
      ))}
    </ol>
  );
}

export function Penutup({ d }: { d: DataPenutup }) {
  return (
    <>
      <p className="bk-kalimat">{d.kalimat}</p>
      <p className="bk-tanda" style={ukur(d.pasangan)}>{d.pasangan}</p>
      {d.turut.length > 0 ? (
        <div className="bk-turut">
          <h3>Turut mengundang</h3>
          <ul>{d.turut.map((t, i) => <li key={i}>{t}</li>)}</ul>
        </div>
      ) : null}
    </>
  );
}
