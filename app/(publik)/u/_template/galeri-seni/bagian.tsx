import type { ReactNode } from 'react';
import type { DataAcara, DataKisah, DataKutipan, DataOrang, DataPenutup } from '../popup-jawa/tipe';
import TombolKalender from '../bunga/kalender';
import { Karya, Lukisan } from './karya';

/* Ruang-ruang statis Galeri Seni (server component). Isi dasbor selalu dirender sebagai teks. */

export function Ruang({ kunci, judul, kelas = '', children }: { kunci: string; judul: string; kelas?: string; children: ReactNode }) {
  return (
    <section className={`gs-ruang ${kelas}`} id={`gs-${kunci}`} aria-labelledby={`gs-j-${kunci}`}>
      <div><h2 id={`gs-j-${kunci}`}>{judul}</h2>{children}</div>
    </section>
  );
}

type PropsMempelai = { orang: [DataOrang, DataOrang]; tamu: string | null; kutipan: DataKutipan | null; hitungan: ReactNode };

export function Mempelai({ orang, tamu, kutipan, hitungan }: PropsMempelai) {
  return (
    <>
      <p className="gs-pengantar">Kami mengundang <b>{tamu || 'Anda'}</b> untuk hadir dan mendoakan pernikahan kami.</p>
      {hitungan}
      <div className="gs-duo">
        {orang.map((o, i) => (
          <article key={i}>
            <Karya><Lukisan src={o.foto} alt={o.foto ? `Lukisan potret ${o.nama}` : `Inisial ${o.nama}`} inisial={o.inisial} /></Karya>
            <div className="gs-plakat">
              <h3>{o.nama}</h3>
              {o.ortu ? <p>{o.ortu}</p> : null}
              {o.ig ? <a href={`https://instagram.com/${encodeURIComponent(o.ig)}`} target="_blank" rel="noopener noreferrer">@{o.ig}</a> : null}
            </div>
          </article>
        ))}
      </div>
      {kutipan ? (
        <blockquote className="gs-kutipan"><p>{kutipan.teks}</p>{kutipan.sumber ? <cite>{kutipan.sumber}</cite> : null}</blockquote>
      ) : null}
    </>
  );
}

export function Acara({ d }: { d: DataAcara }) {
  return (
    <>
      <ol className="gs-acara">
        {d.sesi.map((s) => (
          <li key={s.id} className="gs-label">
            <h3>{s.nama}</h3>
            <p className="gs-jam">{s.jam}</p>
            <p>{s.tanggal}</p>
            {s.lokasi ? <p>{s.lokasi}</p> : null}
            <TombolKalender s={s} kelas="gs-tautan" kelasGalat="gs-galat" />
          </li>
        ))}
      </ol>
      {d.mapsUrl || d.liveUrl ? (
        <div className="gs-aksi">
          {d.mapsUrl ? <a className="gs-tombol" href={d.mapsUrl} target="_blank" rel="noopener noreferrer">Buka peta</a> : null}
          {d.liveUrl ? <a className="gs-tombol gs-garis" href={d.liveUrl} target="_blank" rel="noopener noreferrer">Tonton siaran langsung</a> : null}
        </div>
      ) : null}
      {d.dresscode || d.catatan.length > 0 ? (
        <div className="gs-tata">
          {d.dresscode ? <div><h3>Busana tamu</h3><p>{d.dresscode}</p></div> : null}
          {d.catatan.length > 0 ? <div><h3>Catatan</h3>{d.catatan.map((c) => <p key={c}>{c}</p>)}</div> : null}
        </div>
      ) : null}
    </>
  );
}

export function Kisah({ kisah }: { kisah: DataKisah[] }) {
  return (
    <ol className="gs-kisah">
      {kisah.map((k, i) => (
        <li key={i}>
          {k.tahun ? <b>{k.tahun}</b> : null}
          <div><h3>{k.judul}</h3>{k.teks ? <p>{k.teks}</p> : null}</div>
        </li>
      ))}
    </ol>
  );
}

export function Penutup({ d }: { d: DataPenutup }) {
  return (
    <section className="gs-ruang gs-tutup" aria-labelledby="gs-j-tutup">
      <div>
        <h2 id="gs-j-tutup">Terima kasih</h2>
        <p>{d.kalimat}</p>
        <p className="gs-paraf">{d.pasangan}</p>
        {d.turut.length > 0 ? (
          <div className="gs-turut"><h3>Turut mengundang</h3><ul>{d.turut.map((t, i) => <li key={i}>{t}</li>)}</ul></div>
        ) : null}
      </div>
    </section>
  );
}
