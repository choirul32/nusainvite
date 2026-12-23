import type { DataAcara } from '../popup-jawa/tipe';
import type { InfoBab } from './data';
import TombolKalender from './kalender';
import { Bab, Ikon } from './umum';

/* Waktu & tempat: kartu tiap sesi, lalu dress code, siaran langsung, dan catatan bila ada. */

const URUTAN = ['Pertama', 'Kedua', 'Ketiga', 'Keempat', 'Kelima'];

export default function Acara({ info, d }: { info: InfoBab; d: DataAcara }) {
  return (
    <Bab info={info} label="Rangkaian Acara" judul="Waktu & Tempat">
      {d.sesi.map((s, i) => (
        <article className="dk-kartu dk-muncul dk-popup" key={s.id}>
          {d.sesi.length > 1 ? <p className="dk-label">Acara {URUTAN[i] ?? `ke-${i + 1}`}</p> : null}
          <h3>{s.nama}</h3>
          <p className="dk-baris"><Ikon id="kalender" /><span><b>{s.tanggal}</b></span></p>
          {s.jam ? <p className="dk-baris"><Ikon id="jam" /><span>{s.jam}</span></p> : null}
          {s.lokasi ? <p className="dk-baris dk-lokasi"><Ikon id="pin" /><span>{s.lokasi}</span></p> : null}
          <div className="dk-aksi">
            {d.mapsUrl ? <a className="dk-tombol dk-garis" href={d.mapsUrl} target="_blank" rel="noopener noreferrer">Buka Peta</a> : null}
            <TombolKalender s={s} />
          </div>
        </article>
      ))}
      {d.dresscode || d.liveUrl || d.catatan.length > 0 ? (
        <div className="dk-info2">
          {d.dresscode ? <div className="dk-kartu dk-muncul dk-popup"><p className="dk-label">Busana</p><h4>Dress Code</h4><p>{d.dresscode}</p></div> : null}
          {d.liveUrl ? (
            <div className="dk-kartu dk-muncul dk-popup">
              <p className="dk-label">Siaran Langsung</p><h4>Ikut dari Jauh</h4>
              <a className="dk-tautan-kecil" href={d.liveUrl} target="_blank" rel="noopener noreferrer">Tonton siaran →</a>
            </div>
          ) : null}
          {d.catatan.length > 0 ? (
            <div className="dk-kartu dk-muncul dk-popup"><p className="dk-label">Catatan</p><h4>Untuk Tamu</h4>{d.catatan.map((c, i) => <p key={i}>{c}</p>)}</div>
          ) : null}
        </div>
      ) : null}
    </Bab>
  );
}
