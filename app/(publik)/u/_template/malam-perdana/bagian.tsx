import type { CSSProperties } from 'react';
import { CatatanAcara, FotoOrang, Kutipan, TautanAcara, TeksOrang, TeksSesi, ukur } from '../adat/umum';
import type { DataAcara, DataKisah, DataKutipan, DataOrang, DataPenutup } from '../popup-jawa/tipe';
import { RAGAM } from './bidang';
import { Bidang, Butiran, Lampu } from './hiasan';
import { Poster } from './pulau';

/** Kutipan sebagai kartu judul film bisu. */
export function KartuJudul({ d }: { d: DataKutipan }) {
  return <div className="mp-bisu ad-m"><Bidang ragam="berkas" benih={5} /><div><Kutipan d={d} /></div><Butiran /></div>;
}

/** Tiap mempelai satu poster film di etalase berlampu. */
export function Mempelai({ d }: { d: DataOrang[] }) {
  return (
    <div className="mp-mempelai">
      {d.map((o, i) => <article key={i} className="ad-muncul"><Poster nama={o.nama} mulai={i * 2}><FotoOrang o={o} /></Poster><TeksOrang o={o} /></article>)}
    </div>
  );
}

/** Papan jadwal tayang berhuruf tempel; tiap sesi satu papan. */
export function Acara({ d }: { d: DataAcara }) {
  return (
    <>
      <ul className="mp-jadwal">
        {d.sesi.map((s, i) => <li key={s.id} className="ad-muncul"><Lampu jarak={13} /><Bidang ragam={i % 2 ? 'sabetan' : 'panah'} benih={i * 3 + 5} /><TeksSesi s={s} /></li>)}
      </ul>
      <TautanAcara d={d} />
      <CatatanAcara d={d} />
    </>
  );
}

/** Papan cerita: tiap momen satu panel yang berubah dari sketsa pensil menjadi gambar berwarna. */
export function Kisah({ kisah }: { kisah: DataKisah[] }) {
  return (
    <ol className="mp-cerita">
      {kisah.map((k, i) => {
        const ragam = RAGAM[(i * 2 + 3) % RAGAM.length];
        return (
          <li key={i} className="ad-muncul" style={{ '--i': i } as CSSProperties}>
            <div className="mp-panel" aria-hidden="true">
              <Bidang ragam={ragam} benih={i * 5 + 3} sketsa /><Bidang ragam={ragam} benih={i * 5 + 3} kelas="mp-warna" />
              <svg viewBox="0 0 100 56">{i % 2 ? <path d="M12 44V16H38M30 9l9 7-9 7" /> : <path d="M88 12L56 34M56 24v11h13M10 8V4h8M90 48v4h-8" />}</svg>
            </div>
            <p className="mp-adegan-ke">Adegan {i + 1}</p>
            {k.tahun ? <p className="mp-tahun">{k.tahun}</p> : null}
            <h3>{k.judul}</h3>
            {k.teks ? <p>{k.teks}</p> : null}
          </li>
        );
      })}
    </ol>
  );
}

/** Daftar pemeran di akhir film, memuat nama tamu. */
export function Kredit({ d, nama, tamu }: { d: DataPenutup; nama: [string, string]; tamu: string | null }) {
  return (
    <div className="mp-kredit">
      <p className="ad-kalimat ad-m">{d.kalimat}</p>
      <dl>
        <div className="ad-muncul"><dt>Pemeran utama</dt><dd>{nama[0]}</dd><dd>{nama[1]}</dd></div>
        <div className="ad-muncul mp-tamu"><dt>Bintang tamu malam ini</dt><dd>{tamu ?? 'Anda'}</dd></div>
        {d.turut.length > 0 ? <div className="ad-muncul"><dt>Turut mengundang</dt>{d.turut.map((t, i) => <dd key={i}>{t}</dd>)}</div> : null}
      </dl>
      <p className="mp-tamat ad-muncul">Tamat</p>
      <h2 className="ad-tanda ad-muncul" style={ukur(d.pasangan)}>{d.pasangan}</h2>
    </div>
  );
}
