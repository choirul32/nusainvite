'use client';

import { useMemo, useRef, type CSSProperties } from 'react';
import IsianRsvp, { KodeQr } from '../adat/isian-rsvp';
import { useRsvp } from '../adat/pakai-rsvp';
import { sembur } from '../laris/sembur';
import { getar, kurangiGerak } from '../popup-jawa/gerak';
import type { DataRsvp } from '../popup-jawa/tipe';
import { barisNama } from '../taman/baris-nama';
import { SEMBUR } from './aset';
import { lesat, temu } from './bunyi';
import { Bintang } from './hiasan';
import { susunNama } from './huruf';

/** RSVP: tamu memberi nama satu bintang. Titik hurufnya sudah ada di langit; garisnya tersambung saat ia hadir. */
export default function Rsvp({ d }: { d: DataRsvp }) {
  const peta = useRef<HTMLDivElement>(null);
  const r = useRsvp(d, () => {
    peta.current?.scrollIntoView({ behavior: kurangiGerak() ? 'auto' : 'smooth', block: 'center' });
    setTimeout(() => { lesat(); getar([10, 50, 20]); }, 300);
    setTimeout(() => { temu(); sembur(peta.current, SEMBUR, { x: 50, y: 24, n: 16, jauh: 150 }); }, kurangiGerak() ? 0 : 1900);
  });
  const hadir = r.hasil === 'hadir';
  const nyala = hadir || r.umum;
  const nama = useMemo(() => susunNama(barisNama(r.tamu, 9)), [r.tamu]);
  return (
    <>
      <div ref={peta} className={`rk-peta${nyala ? ' rk-hadir' : ''}${r.baru ? ' rk-baru' : ''}`}>
        <svg className="rk-bintang-tamu" viewBox="-30 -30 60 60" aria-hidden="true"><path className="rk-sinar" d="M0 -29V29M-29 0H29M-17 -17L17 17M17 -17L-17 17" /><Bintang x={0} y={0} r={20} delapan /></svg>
        <p>{nyala ? 'Bintang ini bernama' : 'Satu bintang menunggu nama'}</p>
        {nama.n ? (
          <svg className="rk-nama" viewBox={`-1 -1 ${nama.w + 2} ${nama.h + 2}`} role="img" aria-label={r.tamu} style={{ '--w': nama.w + 2, '--h': nama.h + 2, '--n': nama.n } as CSSProperties}>
            {nama.garis.map((g, i) => <polyline key={i} className="rk-garis" pathLength={1} points={g.titik.map((t) => t.map((v) => v.toFixed(2)).join(' ')).join(' ')} style={{ '--i': g.ke } as CSSProperties} />)}
            {nama.garis.map((g, i) => g.titik.map(([x, y], j) => <Bintang key={`${i}-${j}`} x={x} y={y} r={(i + j) % 4 ? 0.52 : 0.74} ke={g.ke} />))}
          </svg>
        ) : <b className="rk-nama-biasa">{r.tamu}</b>}
      </div>
      <div className="rk-lembar">
        {hadir ? <div className="rk-tiba" role="status"><p>Terima kasih, <b>{r.tamu}</b>. Nama Anda sudah tertulis di langit kami.</p><KodeQr url={d.qrUrl} /></div> : null}
        {r.hasil === 'tidak' ? <p className="ad-pengantar">Terima kasih sudah memberi kabar, {r.tamu}. Doa Anda tetap kami nantikan.</p> : null}
        <IsianRsvp d={d} r={r} ajakan="Bila Anda hadir, bintang ini kami namai dengan nama Anda." />
      </div>
    </>
  );
}
