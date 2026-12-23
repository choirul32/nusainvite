import type { ReactNode } from 'react';
import type { DataAcara, DataKisah, DataKutipan, DataOrang, DataPenutup } from '../popup-jawa/tipe';
import TombolKalender from '../bunga/kalender';
import FotoCetak from './foto-cetak';

/* Bagian statis Poster Tur setelah poster (server component). Isi dasbor selalu dirender sebagai teks. */

export function Bagian({ kunci, judul, kelas = '', children }: { kunci: string; judul: string; kelas?: string; children: ReactNode }) {
  return (
    <section className={`sn-ruang ${kelas}`} id={`sn-${kunci}`} aria-labelledby={`sn-j-${kunci}`}>
      <div><h2 id={`sn-j-${kunci}`}>{judul}</h2>{children}</div>
    </section>
  );
}

type PropsMempelai = { orang: [DataOrang, DataOrang]; panggilan: [string, string]; tamu: string | null; kutipan: DataKutipan | null };

export function Mempelai({ orang, panggilan, tamu, kutipan }: PropsMempelai) {
  return (
    <>
      <p className="sn-pengantar">Kami mengundang <b>{tamu || 'Anda'}</b> untuk hadir dan mendoakan pernikahan kami.</p>
      <div className="sn-duo">
        {orang.map((o, i) => (
          <article key={i}>
            <div className="sn-cetakan"><FotoCetak src={o.foto} alt={o.foto ? `Potret ${o.nama}` : `Inisial ${o.nama}`} inisial={panggilan[i].trim().charAt(0).toUpperCase() || o.inisial} /></div>
            <h3>{o.nama}</h3>
            {o.ortu ? <p>{o.ortu}</p> : null}
            {o.ig ? <a href={`https://instagram.com/${encodeURIComponent(o.ig)}`} target="_blank" rel="noopener noreferrer">@{o.ig}</a> : null}
          </article>
        ))}
      </div>
      {kutipan ? (
        <blockquote className="sn-kutipan"><p>{kutipan.teks}</p>{kutipan.sumber ? <cite>{kutipan.sumber}</cite> : null}</blockquote>
      ) : null}
    </>
  );
}

export function Acara({ d, pasangan }: { d: DataAcara; pasangan: string }) {
  const satuTanggal = new Set(d.sesi.map((s) => s.tanggal)).size === 1;
  return (
    <div className="sn-acara">
      <div className="sn-setlist">
        <p className="sn-setlist-kepala">{pasangan}{satuTanggal ? <span>{d.sesi[0].tanggal}</span> : null}</p>
        <ol>
          {d.sesi.map((s) => (
            <li key={s.id}>
              <h3>{s.nama}</h3>
              <p><b>{s.jam}</b>{satuTanggal ? null : <>, {s.tanggal}</>}</p>
              {s.lokasi ? <p>{s.lokasi}</p> : null}
              <TombolKalender s={s} kelas="sn-tautan" kelasGalat="sn-galat" />
            </li>
          ))}
        </ol>
      </div>
      <div className="sn-samping">
        {d.mapsUrl || d.liveUrl ? (
          <div className="sn-aksi">
            {d.mapsUrl ? <a className="sn-tombol sn-gelap" href={d.mapsUrl} target="_blank" rel="noopener noreferrer">Buka peta</a> : null}
            {d.liveUrl ? <a className="sn-tombol sn-garis" href={d.liveUrl} target="_blank" rel="noopener noreferrer">Tonton siaran langsung</a> : null}
          </div>
        ) : null}
        {d.dresscode ? <div><h3>Busana tamu</h3><p>{d.dresscode}</p></div> : null}
        {d.catatan.length > 0 ? <div><h3>Catatan</h3>{d.catatan.map((c) => <p key={c}>{c}</p>)}</div> : null}
      </div>
    </div>
  );
}

export function Kisah({ kisah }: { kisah: DataKisah[] }) {
  return (
    <ol className="sn-kisah">
      {kisah.map((k, i) => (
        <li key={i}>
          <b>{k.tahun}</b>
          <div><h3>{k.judul}</h3>{k.teks ? <p>{k.teks}</p> : null}</div>
        </li>
      ))}
    </ol>
  );
}

export function Penutup({ d }: { d: DataPenutup }) {
  return (
    <section className="sn-ruang sn-tutup" aria-labelledby="sn-j-tutup">
      <div>
        <h2 id="sn-j-tutup">Terima kasih</h2>
        <p>{d.kalimat}</p>
        <p className="sn-paraf">{d.pasangan}</p>
        {d.turut.length > 0 ? (
          <div className="sn-turut"><h3>Turut mengundang</h3><ul>{d.turut.map((t, i) => <li key={i}>{t}</li>)}</ul></div>
        ) : null}
      </div>
    </section>
  );
}
