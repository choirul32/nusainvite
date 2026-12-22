import type { DataAcara } from './tipe';
import Hitung from './hitung';
import TombolKalender from './tombol-kalender';
import { Ikon, gaya } from './umum';

/* Hari bahagia: hitung mundur, tiap sesi (+ simpan ke kalender), peta, siaran langsung,
   protokol/parkir, dan busana. Bagian yang kosong tidak dirender. */

const WARNA_BUSANA = ['#7d8f69', '#55654a', '#eedfc2', '#b08a45'];

export default function Acara({ d }: { d: DataAcara }) {
  const adaLokasi = d.mapsUrl || d.liveUrl || d.catatan.length > 0;
  return (
    <>
      <Hitung mulai={d.sesi.map((s) => s.mulaiIso)} sekarangIso={d.sekarangIso} />
      {d.sesi.map((s, i) => (
        <div className="pj-sesi pj-pop" style={gaya({ '--d': i + 1 })} key={s.id}>
          <h3>{s.nama}</h3>
          <p className="pj-jam">{s.tanggal} · {s.jam}</p>
          {s.lokasi ? <p>{s.lokasi}</p> : null}
          <div className="pj-tombol-baris"><TombolKalender s={s} /></div>
        </div>
      ))}
      {adaLokasi ? (
        <div className="pj-sesi pj-pop" style={gaya({ '--d': d.sesi.length + 1 })}>
          {d.mapsUrl || d.liveUrl ? (
            <div className="pj-tombol-baris" style={{ marginTop: 0 }}>
              {d.mapsUrl ? (
                <a className="pj-tombol pj-isi" href={d.mapsUrl} target="_blank" rel="noopener noreferrer"><Ikon id="peta" />Buka Google Maps</a>
              ) : null}
              {d.liveUrl ? (
                <a className="pj-tombol" href={d.liveUrl} target="_blank" rel="noopener noreferrer"><Ikon id="live" />Siaran langsung</a>
              ) : null}
            </div>
          ) : null}
          {d.catatan.map((c, i) => <p key={`${c}-${i}`} style={{ marginTop: 14, fontSize: 'calc(.84*var(--pj-r))' }}>{c}</p>)}
        </div>
      ) : null}
      {d.dresscode ? (
        <div className="pj-busana pj-pop" style={gaya({ '--d': d.sesi.length + 2 })}>
          <strong>Busana:</strong> {d.dresscode}
          <div className="pj-warna" aria-hidden="true">
            {WARNA_BUSANA.map((w) => <i key={w} style={{ background: w }} />)}
          </div>
        </div>
      ) : null}
    </>
  );
}
