import Link from 'next/link';
import type { ReactNode } from 'react';
import type { DataAcara, DataKisah, DataKutipan, DataOrang, DataPenutup } from '../popup-jawa/tipe';
import { pisahJam } from '../taman-sari/letak';
import TombolKalender from '../bunga/kalender';
import { KeHalaman } from './pindah';

/* Halaman-halaman statis Sampul Majalah (server component). Isi dasbor selalu dirender sebagai teks. */

type PropsIsi = { tamu: string | null; kutipan: DataKutipan | null; hitungan: ReactNode; daftar: { kunci: string; nama: string; no: number }[] };

export function DaftarIsi({ tamu, kutipan, hitungan, daftar }: PropsIsi) {
  return (
    <>
      <h2>Halo, {tamu ?? 'pembaca'}</h2>
      <p className="mj-pengantar">Majalah ini hanya terbit sekali, dan Anda salah satu yang kami kirimi. Kami mengundang Anda untuk hadir dan mendoakan pernikahan kami.</p>
      {hitungan}
      <ol className="mj-daftar">
        {daftar.map((d) => <li key={d.kunci}><KeHalaman kunci={d.kunci}><b>{d.no}</b><span>{d.nama}</span></KeHalaman></li>)}
      </ol>
      {kutipan ? <blockquote className="mj-kutipan"><p>{kutipan.teks}</p>{kutipan.sumber ? <cite>{kutipan.sumber}</cite> : null}</blockquote> : null}
    </>
  );
}

export function Mempelai({ orang }: { orang: [DataOrang, DataOrang] }) {
  return (
    <>
      <h2>Bintang edisi ini</h2>
      <div className="mj-duo">
        {orang.map((o, i) => (
          <article key={i} className={/\S{11,}/.test(o.nama) || o.nama.length > 30 ? 'mj-tumpuk' : undefined}>
            <div className="mj-potret">
              {o.foto
                // eslint-disable-next-line @next/next/no-img-element
                ? <img src={o.foto} alt={`Potret ${o.nama}`} draggable={false} />
                : <span aria-hidden="true">{o.inisial}</span>}
            </div>
            <div>
              <h3>{o.nama}</h3>
              {o.ortu ? <p>{o.ortu}</p> : null}
              {o.ig ? <a href={`https://instagram.com/${encodeURIComponent(o.ig)}`} target="_blank" rel="noopener noreferrer">@{o.ig}</a> : null}
            </div>
          </article>
        ))}
      </div>
    </>
  );
}

export function Acara({ d }: { d: DataAcara }) {
  return (
    <>
      <h2>Waktu dan tempat</h2>
      <ol className="mj-acara">
        {d.sesi.map((s) => {
          const [jam, zona] = pisahJam(s.jam);
          return (
            <li key={s.id}>
              <h3>{s.nama}</h3>
              <p className="mj-jam">{jam}{zona ? <small> {zona}</small> : null}</p>
              <p>{s.tanggal}</p>
              {s.lokasi ? <p>{s.lokasi}</p> : null}
              <TombolKalender s={s} kelas="mj-tautan" kelasGalat="mj-galat" />
            </li>
          );
        })}
      </ol>
      {d.mapsUrl || d.liveUrl ? (
        <div className="mj-aksi">
          {d.mapsUrl ? <a className="mj-tombol mj-putih" href={d.mapsUrl} target="_blank" rel="noopener noreferrer">Buka peta</a> : null}
          {d.liveUrl ? <a className="mj-tombol mj-garis" href={d.liveUrl} target="_blank" rel="noopener noreferrer">Tonton siaran langsung</a> : null}
        </div>
      ) : null}
      {d.dresscode || d.catatan.length > 0 ? (
        <div className="mj-tata">
          {d.dresscode ? <div><h3>Busana tamu</h3><p>{d.dresscode}</p></div> : null}
          {d.catatan.length > 0 ? <div><h3>Catatan</h3>{d.catatan.map((c) => <p key={c}>{c}</p>)}</div> : null}
        </div>
      ) : null}
    </>
  );
}

export function Kisah({ kisah }: { kisah: DataKisah[] }) {
  return (
    <>
      <h2>Kisah kami</h2>
      <ol className="mj-kisah">
        {kisah.map((k, i) => (
          <li key={i}>
            {k.tahun ? <b>{k.tahun}</b> : null}
            <h3>{k.judul}</h3>
            {k.teks ? <p>{k.teks}</p> : null}
          </li>
        ))}
      </ol>
    </>
  );
}

export function Belakang({ d }: { d: DataPenutup }) {
  return (
    <div className="mj-belakang">
      <h2>Sampai jumpa</h2>
      <p>{d.kalimat}</p>
      <p className="mj-paraf">{d.pasangan}</p>
      {d.turut.length > 0 ? <div><h3>Turut mengundang</h3><ul>{d.turut.map((t, i) => <li key={i}>{t}</li>)}</ul></div> : null}
      <KeHalaman kunci="sampul" kelas="mj-tombol mj-putih">Kembali ke sampul</KeHalaman>
      <footer><i className="mj-kode" aria-hidden="true" /><span>Nusainvite · <Link href="/privasi">Kebijakan privasi</Link></span></footer>
    </div>
  );
}
