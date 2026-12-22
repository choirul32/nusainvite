import Hitung from '../popup-jawa/hitung';
import type { DataAcara } from '../popup-jawa/tipe';
import TombolKalender from './kalender';
import { Halaman, Stabilo } from './umum';

/* Papan tulis (hitung mundur + jadwal pelajaran dari sesi) dan kartu tempat tiap sesi. */

export function Papan({ d }: { d: DataAcara }) {
  const satuHari = new Set(d.sesi.map((s) => s.tanggal)).size === 1;
  return (
    <Halaman id="papan" label="Papan Tulis" judul="Menuju hari H" papan>
      <Hitung mulai={d.sesi.map((s) => s.mulaiIso)} sekarangIso={d.sekarangIso} teksSelesai="Pelajaran sudah selesai. Terima kasih atas doa restunya." />
      <table className="rc-jadwal" aria-label="Jadwal hari H">
        <thead><tr><th>Jam</th><th>Pelajaran</th></tr></thead>
        <tbody>
          {d.sesi.map((s) => (
            <tr key={s.id}><td>{s.jam}</td><td>{s.nama}{satuHari ? null : <small>{s.tanggal}</small>}</td></tr>
          ))}
        </tbody>
      </table>
    </Halaman>
  );
}

export default function Acara({ d }: { d: DataAcara }) {
  return (
    <Halaman id="acara" label="Waktu & Tempat" judul={<>Tempat <Stabilo>upacara</Stabilo></>}>
      <div className="rc-acara">
        {d.sesi.map((s) => (
          <article className="rc-kartu" key={s.id}>
            <span className="rc-selotip" aria-hidden="true" />
            <h3>{s.nama}</h3>
            <p className="rc-waktu">{s.tanggal} · {s.jam}</p>
            {s.lokasi ? <p>{s.lokasi}</p> : null}
            <div className="rc-aksi">
              {d.mapsUrl ? <a className="rc-tombol rc-putih" href={d.mapsUrl} target="_blank" rel="noopener noreferrer">Buka peta</a> : null}
              <TombolKalender s={s} />
            </div>
          </article>
        ))}
        {d.dresscode ? <article className="rc-kartu"><h3>Seragam</h3><p>{d.dresscode}</p></article> : null}
        {d.liveUrl ? (
          <article className="rc-kartu">
            <h3>Kelas daring</h3><p>Ikuti acaranya dari jauh lewat siaran langsung.</p>
            <div className="rc-aksi"><a className="rc-tombol rc-putih" href={d.liveUrl} target="_blank" rel="noopener noreferrer">Tonton siaran</a></div>
          </article>
        ) : null}
        {d.catatan.length > 0 ? <article className="rc-kartu"><h3>Tata tertib</h3>{d.catatan.map((c, i) => <p key={i}>{c}</p>)}</article> : null}
      </div>
    </Halaman>
  );
}
