'use client';
/* eslint-disable @next/next/no-img-element */

import { useRef, type CSSProperties } from 'react';
import IsianRsvp, { KodeQr } from '../adat/isian-rsvp';
import { useRsvp } from '../adat/pakai-rsvp';
import { sembur } from '../laris/sembur';
import { kurangiGerak } from '../popup-jawa/gerak';
import type { DataRsvp } from '../popup-jawa/tipe';
import { barisNama } from '../taman/baris-nama';
import { IKAT, LENTERA, PIRING, SEMBUR, SENDOK, SERBET } from './aset';
import { ding, genjreng, kayu } from './bunyi';

/** RSVP: kartu nama tamu diletakkan di piringnya, dan lenteranya menyala, begitu ia menyatakan hadir. */
export default function Rsvp({ d }: { d: DataRsvp }) {
  const meja = useRef<HTMLDivElement>(null);
  const r = useRsvp(d, () => {
    kayu();
    meja.current?.scrollIntoView({ behavior: kurangiGerak() ? 'auto' : 'smooth', block: 'center' });
    setTimeout(() => { genjreng(); ding(4); sembur(meja.current, SEMBUR, { x: 50, y: 50, n: 16, jauh: 140 }); }, kurangiGerak() ? 0 : 1150);
  });
  const hadir = r.hasil === 'hadir';
  /* Undangan umum tidak bisa menjawab, jadi kartunya langsung di piring sebagai sambutan. */
  const duduk = hadir || r.umum;
  const nama = barisNama(r.tamu, 14);
  return (
    <>
      <div ref={meja} className={`kb-kursi${duduk ? ' kb-duduk' : ''}${r.baru ? ' kb-baru' : ''}`} role="img" aria-label={duduk ? `Kartu nama ${r.tamu} di atas piringnya` : `Kartu nama ${r.tamu}, belum diletakkan`}>
        <i className="kb-taplak" />
        <img className="kb-k-serbet" src={SERBET.src} alt="" width={SERBET.w} height={SERBET.h} loading="lazy" draggable={false} />
        <img className="kb-k-piring" src={PIRING.src} alt="" width={PIRING.w} height={PIRING.h} loading="lazy" draggable={false} />
        <img className="kb-k-sendok" src={SENDOK.src} alt="" width={SENDOK.w} height={SENDOK.h} loading="lazy" draggable={false} />
        <img className="kb-k-lentera" src={LENTERA.src} alt="" width={LENTERA.w} height={LENTERA.h} loading="lazy" draggable={false} />
        <img className="kb-k-ikat" src={IKAT.src} alt="" width={IKAT.w} height={IKAT.h} loading="lazy" draggable={false} />
        <div className="kb-kartu-nama" style={{ '--n': Math.max(...nama.map((x) => x.length), 5) } as CSSProperties}><small>{duduk ? 'Selamat datang' : 'Kursi untuk'}</small>{nama.map((x, i) => <b key={i}>{x}</b>)}</div>
      </div>
      <div className="kb-kertas">
        {hadir ? <div className="kb-tiba" role="status"><p>Terima kasih, <b>{r.tamu}</b>. Kursi Anda sudah kami siapkan.</p><KodeQr url={d.qrUrl} /></div> : null}
        {r.hasil === 'tidak' ? <p className="ad-pengantar">Terima kasih sudah memberi kabar, {r.tamu}. Doa Anda tetap kami nantikan.</p> : null}
        <IsianRsvp d={d} r={r} ajakan="Bila Anda hadir, kartu ini kami letakkan di piring Anda." />
      </div>
    </>
  );
}
