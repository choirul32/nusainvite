import { HitungMundur } from './animasi';
import { IkonKalender, IkonPin, unduhKalender } from './ikon';
import { pisahWaktu } from './teks';
import type { LayarProps } from './tipe';

/* Layar 4: papan keberangkatan (semua sesi + hitung mundur) dan catatan perjalanan. */
export default function LayarJadwal({ v }: LayarProps) {
  const { acara, sesi, waktu, nama } = v;
  const catatan = [
    { label: 'Dress code', isi: acara.dresscode },
    { label: 'Info tamu', isi: acara.protokol },
    { label: 'Parkir', isi: acara.parkir },
    { label: 'Turut mengundang', isi: acara.turut.join(', ') },
  ].filter((c) => c.isi);

  return (
    <article className={`lv-jadwal${catatan.length > 0 || acara.liveUrl ? '' : ' lv-jadwal-satu'}`}>
      <section className="lv-papan">
        <header><h2>Departures</h2><HitungMundur mulai={sesi.map((s) => s.mulai)} /></header>
        <ul className="lv-gulir">
          {sesi.length === 0 && <li className="lv-papan-kosong">Jadwal acara menyusul.</li>}
          {sesi.map((s) => {
            const w = pisahWaktu(waktu[s.id]);
            return (
              <li key={s.id}>
                <span className="lv-ketik lv-papan-jam">{w.jam}</span>
                <div>
                  <h3>{s.nama}</h3>
                  <p>{w.tanggal} · {s.lokasi || 'Lokasi menyusul'}</p>
                </div>
              </li>
            );
          })}
        </ul>
        <footer>
          {acara.mapsUrl && (
            <a className="lv-tombol lv-tombol-isi" href={acara.mapsUrl} target="_blank" rel="noopener noreferrer"><IkonPin /> Buka peta</a>
          )}
          {sesi.length > 0 && (
            <button type="button" className="lv-tombol" onClick={() => unduhKalender(nama, sesi)}><IkonKalender /> Simpan tanggal</button>
          )}
        </footer>
      </section>

      {(catatan.length > 0 || acara.liveUrl) && (
        <section className="lv-label-bagasi">
          <span className="lv-lubang" aria-hidden />
          <div className="lv-gulir">
            <dl>
              {catatan.map((c) => <div key={c.label}><dt className="lv-label">{c.label}</dt><dd>{c.isi}</dd></div>)}
            </dl>
            {acara.liveUrl && (
              <a className="lv-tombol" href={acara.liveUrl} target="_blank" rel="noopener noreferrer">Tonton siaran langsung</a>
            )}
          </div>
        </section>
      )}
    </article>
  );
}
