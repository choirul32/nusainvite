import type { CSSProperties, ReactNode } from 'react';
import type { DataAcara, DataKisah, DataKutipan, DataOrang, DataPenutup } from '../popup-jawa/tipe';
import { kataTerpanjang } from '../bunga/rangkai';
import TombolKalender from '../bunga/kalender';
import { motifTeks } from './huruf';
import Pita from './pita';
import type { Motif } from './sulam.ts';
import Sulaman from './sulaman';
import { TombolUlang } from './ulang';

/* Bagian statis isi undangan (server component). Tiap bagian dibuka satu pita motif yang tersulam
   dari tengah saat terlihat. Isi dasbor selalu dirender sebagai teks. */

const ukur = (teks: string) => ({ '--kata': kataTerpanjang(teks) }) as CSSProperties;

type PropsBagian = { kunci: string; judul?: string; pita: Motif; gelap?: boolean; children: ReactNode };

export function Bagian({ kunci, judul, pita, gelap, children }: PropsBagian) {
  return (
    <section className={`lp-bagian lp-b-${kunci}${gelap ? ' lp-gelap' : ''}`} aria-label={judul}>
      <Pita motif={pita} sel={4} kelas="lp-bentang" />
      <div className="lp-kolom">
        {judul ? <h2>{judul}</h2> : null}
        {children}
      </div>
    </section>
  );
}

/** "kekuasaan-Nya" dan sejenisnya tidak boleh terpisah di ujung baris. */
const utuh = (teks: string) => teks.split(/(\S+-(?:Nya|Ku|Mu)\S*)/).map((t, i) => (i % 2 === 1 ? <span key={i} className="lp-utuh">{t}</span> : t));

export function Kutipan({ d }: { d: DataKutipan }) {
  return <blockquote className="lp-kutipan"><p>{utuh(d.teks)}</p>{d.sumber ? <cite>{d.sumber}</cite> : null}</blockquote>;
}

export function Mempelai({ orang }: { orang: [DataOrang, DataOrang] }) {
  return (
    <div className="lp-pasangan">
      {orang.map((o, i) => (
        <article key={i}>
          <div className="lp-potret">
            {o.foto ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={o.foto} alt={`Potret ${o.nama}`} loading="lazy" />
            ) : <span aria-hidden="true">{o.inisial}</span>}
          </div>
          <h3 style={ukur(o.nama)}>{o.nama}</h3>
          {o.ortu ? <p>{o.ortu}</p> : null}
          {o.ig ? <a href={`https://instagram.com/${encodeURIComponent(o.ig)}`} target="_blank" rel="noopener noreferrer">@{o.ig}</a> : null}
        </article>
      ))}
    </div>
  );
}

export function Acara({ d }: { d: DataAcara }) {
  return (
    <>
      <ul className="lp-sesi">
        {d.sesi.map((s) => (
          <li key={s.id}>
            <h3>{s.nama}</h3>
            <p className="lp-jam">{s.jam}</p>
            <p>{s.tanggal}</p>
            {s.lokasi ? <p>{s.lokasi}</p> : null}
            <TombolKalender s={s} kelas="lp-tautan" kelasGalat="lp-status lp-galat" />
          </li>
        ))}
      </ul>
      {d.mapsUrl || d.liveUrl ? (
        <div className="lp-baris">
          {d.mapsUrl ? <a className="lp-tombol lp-utama" href={d.mapsUrl} target="_blank" rel="noopener noreferrer">Buka peta</a> : null}
          {d.liveUrl ? <a className="lp-tombol" href={d.liveUrl} target="_blank" rel="noopener noreferrer">Tonton siaran langsung</a> : null}
        </div>
      ) : null}
      {d.dresscode || d.catatan.length > 0 ? (
        <dl className="lp-catatan">
          {d.dresscode ? <><dt>Busana</dt><dd>{d.dresscode}</dd></> : null}
          {d.catatan.length > 0 ? <><dt>Catatan</dt>{d.catatan.map((c) => <dd key={c}>{c}</dd>)}</> : null}
        </dl>
      ) : null}
    </>
  );
}

export function Kisah({ kisah }: { kisah: DataKisah[] }) {
  return (
    <ol className="lp-kisah">
      {kisah.map((k, i) => (
        <li key={i}>
          {/^\d{4}$/.test(k.tahun.trim())
            ? <p className="lp-tahun"><Sulaman motif={motifTeks(k.tahun.trim())} /><span className="lp-samar">{k.tahun}</span></p>
            : k.tahun ? <p className="lp-waktu">{k.tahun}</p> : null}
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
      <p className="lp-kalimat">{d.kalimat}</p>
      <h2 className="lp-tanda" style={ukur(d.pasangan)}>{d.pasangan}</h2>
      {d.turut.length > 0 ? <div className="lp-turut"><h3>Turut mengundang</h3><ul>{d.turut.map((t, i) => <li key={i}>{t}</li>)}</ul></div> : null}
      <TombolUlang />
    </>
  );
}
