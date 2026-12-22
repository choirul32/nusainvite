import type { DataAcara } from '../popup-jawa/tipe';
import type { InfoStage } from './data';
import TombolKalender from './kalender';
import { Ikon, Stage } from './umum';

/* Stage Lokasi: tiap sesi sebagai "Main Quest", peta, siaran langsung, dress code, tata tertib. */

const ROMAWI = ['I', 'II', 'III', 'IV', 'V'];

export default function Lokasi({ info, d }: { info: InfoStage; d: DataAcara }) {
  const kotak = Number(Boolean(d.dresscode)) + Number(Boolean(d.liveUrl)) + Number(d.catatan.length > 0);
  return (
    <Stage info={info} kicker="Basecamp" judul="Titik Kumpul Perayaan" lencana={`${d.sesi.length} Quest`}>
      {d.sesi.map((s, i) => (
        <article className={`pt-quest${i % 2 ? ' pt-bos' : ''}`} key={s.id}>
          <p className="pt-q-tag">Main Quest {ROMAWI[i] ?? i + 1}</p>
          <h3>{s.nama}</h3>
          <p className="pt-baris"><Ikon id="kalender" /><span><b>{s.tanggal}</b></span></p>
          <p className="pt-baris"><Ikon id="jam" /><span>{s.jam}</span></p>
          {s.lokasi ? <p className="pt-baris"><Ikon id="pin" /><span>{s.lokasi}</span></p> : null}
          <div className="pt-aksi">
            {d.mapsUrl ? <a className="pt-btn" href={d.mapsUrl} target="_blank" rel="noopener noreferrer"><Ikon id="pin" />Buka Peta</a> : null}
            <TombolKalender s={s} />
          </div>
        </article>
      ))}
      {kotak > 0 ? (
        <div className={`pt-info2${kotak === 1 ? ' pt-satu' : ''}`}>
          {d.dresscode ? <div className="pt-info"><p className="pt-q-tag">Armor Set</p><h4>Dress Code</h4><p>{d.dresscode}</p></div> : null}
          {d.liveUrl ? (
            <div className="pt-info">
              <p className="pt-q-tag">Siaran Langsung</p><h4>Ikut dari Jauh</h4>
              <a className="pt-btn" href={d.liveUrl} target="_blank" rel="noopener noreferrer"><Ikon id="siaran" />Tonton</a>
            </div>
          ) : null}
          {d.catatan.length > 0 ? (
            <div className="pt-info"><p className="pt-q-tag">Aturan Party</p><h4>Tata Tertib</h4>{d.catatan.map((c, i) => <p key={i}>{c}</p>)}</div>
          ) : null}
        </div>
      ) : null}
    </Stage>
  );
}
