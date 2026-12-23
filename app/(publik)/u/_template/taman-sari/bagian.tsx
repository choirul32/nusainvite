import type { CSSProperties, ReactNode } from 'react';
import type { DataAcara, DataKutipan, DataOrang, DataPenutup } from '../popup-jawa/tipe';
import HitungMundur from '../HitungMundur';
import TombolKalender from '../bunga/kalender';
import KeKolam from './ke-kolam';
import { kataTerpanjang } from './letak';

/* Bagian statis Taman Sari setelah kolam (server component). Isi dasbor selalu dirender sebagai teks. */

export function Bagian({ kunci, judul, kelas = '', children }: { kunci: string; judul: string; kelas?: string; children: ReactNode }) {
  return (
    <section className={`ts-ruang ${kelas}`} id={`ts-${kunci}`} aria-labelledby={`ts-j-${kunci}`}>
      <div><h2 id={`ts-j-${kunci}`}>{judul}</h2>{children}</div>
    </section>
  );
}

/* Bingkai yang sama dengan gapura (704x987). */
const LENGKUNG = 'M146 874V338Q146 118 352 118Q558 118 558 338V874Z';

function Potret({ o, inisial, id }: { o: DataOrang; inisial: string; id: string }) {
  return (
    <svg viewBox="0 0 704 987" role="img" aria-label={o.foto ? `Potret ${o.nama}` : `Inisial ${o.nama}`}>
      <clipPath id={id}><path d={LENGKUNG} /></clipPath>
      <g clipPath={`url(#${id})`}>
        <rect width="704" height="987" fill="#0b4856" />
        {o.foto ? (
          <image href={o.foto} x="140" y="112" width="424" height="768" preserveAspectRatio="xMidYMid slice" />
        ) : (
          <>
            <image href="/taman-sari/gambar/istana.webp" x="-460" y="172" width="1624" height="706" opacity=".3" />
            <text x="352" y="560" textAnchor="middle" className="ts-inisial">{inisial}</text>
          </>
        )}
      </g>
      <image href="/taman-sari/gambar/bingkai.webp" width="704" height="987" />
    </svg>
  );
}

type PropsMempelai = { orang: [DataOrang, DataOrang]; panggilan: [string, string]; tamu: string | null; kutipan: DataKutipan | null };

export function Mempelai({ orang, panggilan, tamu, kutipan }: PropsMempelai) {
  return (
    <>
      {kutipan ? (
        <blockquote className="ts-kutipan"><p>{kutipan.teks}</p>{kutipan.sumber ? <cite>{kutipan.sumber}</cite> : null}</blockquote>
      ) : null}
      <p className="ts-pengantar">Kami mengundang <b>{tamu || 'Anda'}</b> untuk hadir dan mendoakan pernikahan kami.</p>
      <div className="ts-duo">
        {orang.map((o, i) => (
          <article key={i}>
            <Potret o={o} inisial={panggilan[i].trim().charAt(0).toUpperCase()} id={`ts-potret-${i}`} />
            <h3>{o.nama}</h3>
            {o.ortu ? <p>{o.ortu}</p> : null}
            {o.ig ? <a href={`https://instagram.com/${encodeURIComponent(o.ig)}`} target="_blank" rel="noopener noreferrer">@{o.ig}</a> : null}
          </article>
        ))}
      </div>
    </>
  );
}

export function Acara({ d, depan }: { d: DataAcara; depan: { mulai: string; nama: string } | null }) {
  return (
    <>
      {depan ? <HitungMundur target={depan.mulai} label={depan.nama} /> : null}
      <ul className="ts-sesi">
        {d.sesi.map((s) => (
          <li key={s.id}>
            <h3>{s.nama}</h3>
            <p><b>{s.jam}</b><br />{s.tanggal}</p>
            {s.lokasi ? <p>{s.lokasi}</p> : null}
            <TombolKalender s={s} kelas="ts-tautan" kelasGalat="ts-galat" />
          </li>
        ))}
      </ul>
      {d.mapsUrl || d.liveUrl ? (
        <div className="ts-aksi ts-kiri">
          {d.mapsUrl ? <a className="ts-tombol ts-gelap" href={d.mapsUrl} target="_blank" rel="noopener noreferrer">Buka peta</a> : null}
          {d.liveUrl ? <a className="ts-tombol ts-garis" href={d.liveUrl} target="_blank" rel="noopener noreferrer">Tonton siaran langsung</a> : null}
        </div>
      ) : null}
      {d.dresscode || d.catatan.length > 0 ? (
        <div className="ts-catatan">
          {d.dresscode ? <div><h3>Busana tamu</h3><p>{d.dresscode}</p></div> : null}
          {d.catatan.length > 0 ? <div><h3>Catatan</h3>{d.catatan.map((c) => <p key={c}>{c}</p>)}</div> : null}
        </div>
      ) : null}
    </>
  );
}

/** Air terbuka di antara dua tempat; di sinilah perahu terlihat lewat. */
export function Celah({ teratai = 0 }: { teratai?: 0 | 1 | 2 }) {
  return (
    <div className="ts-celah" aria-hidden="true">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {Array.from({ length: teratai }, (_, i) => <img key={i} src="/taman-sari/gambar/teratai.webp" alt="" width={240} height={223} loading="lazy" />)}
    </div>
  );
}

/** Tangga batu dari teras RSVP turun ke air; perahu berhenti di kakinya. */
export function Dermaga() {
  return (
    <div className="ts-dermaga" aria-hidden="true">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/taman-sari/gambar/dermaga.webp" alt="" width={900} height={492} loading="lazy" />
    </div>
  );
}

export function Penutup({ d }: { d: DataPenutup }) {
  return (
    <section className="ts-ruang ts-tutup" aria-labelledby="ts-j-tutup">
      <div>
        <h2 id="ts-j-tutup" style={{ '--kata': kataTerpanjang(d.pasangan) } as CSSProperties}>{d.pasangan}</h2>
        <p>{d.kalimat}</p>
        {d.turut.length > 0 ? (
          <div className="ts-turut"><h3>Turut mengundang</h3><ul>{d.turut.map((t, i) => <li key={i}>{t}</li>)}</ul></div>
        ) : null}
        <div className="ts-aksi"><KeKolam>Kembali ke kolam lilin</KeKolam></div>
      </div>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="ts-istana" src="/taman-sari/gambar/istana.webp" alt="" width={1400} height={609} loading="lazy" />
    </section>
  );
}
