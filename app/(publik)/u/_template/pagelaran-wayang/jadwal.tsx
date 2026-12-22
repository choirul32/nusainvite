import type { DataAcara } from '../popup-jawa/tipe';
import Hitung from '../popup-jawa/hitung';
import Bab from './bab';
import TombolKalender from './kalender';

/* "Menuju hari pagelaran": hitung mundur (komponen Pop-up Jawa, kelasnya digayakan ulang di
   bawah .pw-akar), tiap sesi + simpan ke kalender, peta, siaran langsung, protokol/parkir,
   dan busana tamu (teks dari dasbor). */

export default function Jadwal({ d }: { d: DataAcara }) {
  return (
    <Bab id="jadwal" judul="Menuju hari pagelaran" varian="padang">
      <Hitung mulai={d.sesi.map((s) => s.mulaiIso)} sekarangIso={d.sekarangIso} />
      <ul className="pw-sesi">
        {d.sesi.map((s) => (
          <li key={s.id}>
            <h3>{s.nama}</h3>
            <p><b>{s.tanggal}</b> · {s.jam}</p>
            {s.lokasi ? <p>{s.lokasi}</p> : null}
            <TombolKalender s={s} label="Simpan ke kalender" />
          </li>
        ))}
      </ul>
      {d.mapsUrl || d.liveUrl ? (
        <div className="pw-aksi pw-kiri">
          {d.mapsUrl ? <a className="pw-tbl pw-gelap" href={d.mapsUrl} target="_blank" rel="noopener noreferrer">Buka Google Maps</a> : null}
          {d.liveUrl ? <a className="pw-tbl pw-gelap" href={d.liveUrl} target="_blank" rel="noopener noreferrer">Siaran langsung</a> : null}
        </div>
      ) : null}
      {d.catatan.length > 0 || d.dresscode ? (
        <div className="pw-busana">
          {d.dresscode ? <div><h3>Busana tamu</h3><p>{d.dresscode}</p></div> : null}
          {d.catatan.length > 0 ? (
            <div><h3>Tata tertib</h3>{d.catatan.map((c, i) => <p key={`${c}-${i}`}>{c}</p>)}</div>
          ) : null}
        </div>
      ) : null}
    </Bab>
  );
}
