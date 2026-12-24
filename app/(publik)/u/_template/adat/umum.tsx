import type { CSSProperties, ReactNode } from 'react';
import { kataTerpanjang } from '../bunga/rangkai';
import TombolKalender from '../bunga/kalender';
import type { DataAcara, DataKutipan, DataOrang, DataPenutup, DataSesi } from '../popup-jawa/tipe';

/* Potongan isi bersama seri adat (server component). Tata letak dan geraknya milik tiap template. */

/** Panjang kata terpanjang untuk CSS, supaya nama panjang mengecil dan tidak terpotong. */
export const ukur = (teks: string) => ({ '--kata': kataTerpanjang(teks) }) as CSSProperties;
/** Urutan gerak masuk; dipakai `animation-delay` di CSS. */
export const urut = (i: number) => ({ '--i': i }) as CSSProperties;

/** "kekuasaan-Nya" dan sejenisnya tidak boleh terpisah di ujung baris. */
export const utuh = (teks: string) => teks.split(/(\S+-(?:Nya|Ku|Mu)\S*)/).map((t, i) => (i % 2 === 1 ? <span key={i} className="ad-utuh">{t}</span> : t));

type PropsBagian = { kunci: string; judul?: string; kelas?: string; /** Hiasan di belakang isi. */ hias?: ReactNode; children: ReactNode };

export function Bagian({ kunci, judul, kelas = '', hias, children }: PropsBagian) {
  return (
    <section className={`ad-bagian ad-b-${kunci} ${kelas}`} aria-label={judul}>
      {hias}
      <div className="ad-kolom">
        {judul ? <h2 className="ad-judul ad-m">{judul}</h2> : null}
        {children}
      </div>
    </section>
  );
}

export function Kutipan({ d }: { d: DataKutipan }) {
  return <blockquote className="ad-kutipan ad-m"><p>{utuh(d.teks)}</p>{d.sumber ? <cite>{d.sumber}</cite> : null}</blockquote>;
}

export function TeksOrang({ o }: { o: DataOrang }) {
  return (
    <div className="ad-orang">
      <h3 style={ukur(o.nama)}>{o.nama}</h3>
      {o.ortu ? <p>{o.ortu}</p> : null}
      {o.ig ? <a href={`https://instagram.com/${encodeURIComponent(o.ig)}`} target="_blank" rel="noopener noreferrer">@{o.ig}</a> : null}
    </div>
  );
}

/** Foto mempelai; tanpa foto memakai inisial. */
export function FotoOrang({ o }: { o: DataOrang }) {
  // eslint-disable-next-line @next/next/no-img-element
  return o.foto ? <img src={o.foto} alt={`Potret ${o.nama}`} loading="lazy" draggable={false} /> : <span className="ad-inisial" aria-hidden="true">{o.inisial}</span>;
}

export function TeksSesi({ s }: { s: DataSesi }) {
  return (
    <div className="ad-sesi">
      <h3>{s.nama}</h3>
      <p className="ad-jam">{s.jam}</p>
      <p>{s.tanggal}</p>
      {s.lokasi ? <p>{s.lokasi}</p> : null}
      <TombolKalender s={s} kelas="ad-tautan" kelasGalat="ad-status ad-galat" />
    </div>
  );
}

export function TautanAcara({ d }: { d: DataAcara }) {
  if (!d.mapsUrl && !d.liveUrl) return null;
  return (
    <div className="ad-baris ad-m">
      {d.mapsUrl ? <a className="ad-tombol ad-utama" href={d.mapsUrl} target="_blank" rel="noopener noreferrer">Buka peta</a> : null}
      {d.liveUrl ? <a className="ad-tombol" href={d.liveUrl} target="_blank" rel="noopener noreferrer">Tonton siaran langsung</a> : null}
    </div>
  );
}

export function CatatanAcara({ d }: { d: DataAcara }) {
  if (!d.dresscode && d.catatan.length === 0) return null;
  return (
    <dl className="ad-catatan ad-m">
      {d.dresscode ? <><dt>Busana</dt><dd>{d.dresscode}</dd></> : null}
      {d.catatan.length > 0 ? <><dt>Catatan</dt>{d.catatan.map((c) => <dd key={c}>{c}</dd>)}</> : null}
    </dl>
  );
}

export function TeksPenutup({ d, terima }: { d: DataPenutup; /** Ucapan terima kasih bahasa daerah. */ terima?: ReactNode }) {
  return (
    <>
      <p className="ad-kalimat ad-m">{d.kalimat}</p>
      {terima ? <p className="ad-terima ad-m">{terima}</p> : null}
      <h2 className="ad-tanda ad-m" style={ukur(d.pasangan)}>{d.pasangan}</h2>
      {d.turut.length > 0 ? <div className="ad-turut ad-m"><h3>Turut mengundang</h3><ul>{d.turut.map((t, i) => <li key={i}>{t}</li>)}</ul></div> : null}
    </>
  );
}
