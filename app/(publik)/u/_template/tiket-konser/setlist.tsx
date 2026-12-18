'use client';

import { useEffect, useRef, useState } from 'react';
import { useKonser } from './konteks';
import { buatIcs } from './format';

/* Jadwal acara sebagai setlist: sesi di tengah layar = NOW PLAYING. */

export type Trek = {
  id: string;
  nama: string;
  tanggal: string;
  jam: string;
  lokasi: string;
  mulaiIso: string;
  mulaiTeks: string;
};

type Props = {
  trek: Trek[];
  mapsUrl: string;
  liveUrl: string;
  catatan: string[];
  namaPasangan: string;
};

export default function Setlist({ trek, mapsUrl, liveUrl, catatan, namaPasangan }: Props) {
  const { toast } = useKonser();
  const [main, setMain] = useState(-1);
  const item = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver((entri) => {
      entri.forEach((e) => { if (e.isIntersecting) setMain(item.current.indexOf(e.target as HTMLDivElement)); });
    }, { rootMargin: '-40% 0px -40% 0px' });
    item.current.forEach((el) => el && io.observe(el));
    return () => io.disconnect();
  }, [trek.length]);

  const simpanKalender = (t: Trek) => {
    const isi = buatIcs(`${t.nama} ${namaPasangan}`, t.mulaiIso, t.lokasi, `Undangan pernikahan ${namaPasangan}`);
    if (!isi) { toast('Jadwal belum bisa diunduh.'); return; }
    const url = URL.createObjectURL(new Blob([isi], { type: 'text/calendar;charset=utf-8' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = 'tiket-konser.ics';
    a.click();
    URL.revokeObjectURL(url);
    toast('Jadwal acara diunduh ke kalender!');
  };

  return (
    <section className="tk-ticket-sheet tk-screen-sheet tk-reveal" id="tk-sec-jadwal">
      <div className="tk-sec-pad">
        <div className="tk-sec-kicker">Official Setlist &amp; Venue</div>
        <h3 className="tk-sec-heading">Susunan Pertunjukan</h3>
        <p className="tk-sec-desc">Pastikan tiket Anda siap sebelum pintu gerbang dibuka. Berikut jadwal lengkap rangkaian acara kami:</p>

        {trek.map((t, i) => (
          <div
            key={t.id}
            ref={(el) => { item.current[i] = el; }}
            className={`tk-setlist-item${i % 2 === 1 ? ' tk-encore' : ''}${i === main ? ' tk-playing' : ''}${i < main ? ' tk-played' : ''}`}
          >
            <div className="tk-track-no">{String(i + 1).padStart(2, '0')}</div>
            <div className="tk-track-body">
              <div className="tk-np-head">
                <span className="tk-np-eq"><i /><i /><i /><i /></span>
                <span className="tk-np-label">{i === main ? 'NOW PLAYING' : i < main ? 'PLAYED' : 'UP NEXT'}</span>
              </div>
              <span className="tk-set-badge">Sesi {i + 1}</span>
              <h4 className="tk-set-title">{t.nama}</h4>
              <div className="tk-set-meta">
                <strong>{t.tanggal}</strong><br />
                Pukul {t.jam}<br />
                <em>{t.lokasi || 'Lokasi menyusul'}</em>
              </div>
              <div className="tk-set-actions">
                {mapsUrl ? (
                  <a className="tk-btn-mini" href={mapsUrl} target="_blank" rel="noopener noreferrer">&#128205; {i === 0 ? 'Buka Google Maps' : 'Petunjuk Arah'}</a>
                ) : null}
                <button className="tk-btn-mini" type="button" onClick={() => simpanKalender(t)}>&#128197; Simpan Kalender</button>
              </div>
              <div className="tk-np-bar"><span /></div>
              <div className="tk-np-time"><span>{t.mulaiTeks}</span></div>
            </div>
          </div>
        ))}

        {liveUrl ? (
          <div className="tk-set-actions tk-aksi-tengah">
            <a className="tk-btn-mini" href={liveUrl} target="_blank" rel="noopener noreferrer">&#128250; Siaran Langsung</a>
          </div>
        ) : null}
        {catatan.map((c) => <p className="tk-sec-desc tk-catatan" key={c}>{c}</p>)}
      </div>
    </section>
  );
}
