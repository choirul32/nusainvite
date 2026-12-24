'use client';
/* eslint-disable @next/next/no-img-element */

import { Fragment, useMemo, useRef, type CSSProperties } from 'react';
import IsianRsvp, { KodeQr } from '../adat/isian-rsvp';
import { useRsvp } from '../adat/pakai-rsvp';
import { sembur } from '../laris/sembur';
import { getar, kurangiGerak } from '../popup-jawa/gerak';
import type { DataRsvp } from '../popup-jawa/tipe';
import { barisNama } from '../taman/baris-nama';
import { BALOK, SEMBUR, TANGKAI } from './aset';
import { cap, denting } from './bunyi';

/** RSVP: nama tamu masih garis pensil. Saat ia hadir, tiap huruf ditekan balok sampai namanya tercetak. */
export default function Rsvp({ d }: { d: DataRsvp }) {
  const el = useRef<HTMLDivElement>(null);
  const { tamu, ...r } = { ...useRsvp(d, () => {
    el.current?.scrollIntoView({ behavior: kurangiGerak() ? 'auto' : 'smooth', block: 'center' });
    if (kurangiGerak()) { denting(); return; }
    const n = [...(d.namaTamu || 'Tamu').replace(/\s/g, '')].length;
    const jeda = Math.min(150, 2100 / n);
    for (let i = 0; i < n; i++) setTimeout(() => { cap(i); if (i % 2 === 0) getar(7); }, 420 + i * jeda);
    setTimeout(() => { denting(1); getar([10, 40, 18]); sembur(el.current, SEMBUR, { x: 50, y: 46, n: 20, jauh: 170 }); }, 650 + n * jeda);
  }) };
  const hadir = r.hasil === 'hadir';
  /* Undangan umum tidak bisa menjawab, jadi namanya langsung tercetak sebagai sambutan. */
  const nyala = hadir || r.umum;
  const baris = useMemo(() => barisNama(tamu, tamu.length > 34 ? 19 : 12), [tamu]);
  const n = [...tamu.replace(/\s/g, '')].length;
  let ke = 0;
  return (
    <>
      <div ref={el} className={`db-contoh db-merah db-nama${tamu.length > 34 ? ' db-nama-panjang' : ''}${nyala ? ' db-tercetak' : ''}${nyala && r.baru ? ' db-menekan' : ''}`} role="img" aria-label={nyala ? `Nama ${tamu} tercetak di kertas` : `Nama ${tamu} baru digaris pensil, belum dicetak`} style={{ '--panjang': Math.max(...baris.map((x) => x.length)), '--jeda': `${Math.min(150, 2100 / n)}ms` } as CSSProperties}>
        <p>{baris.map((x, i) => <span key={i}>{x.split(' ').map((k, j) => <Fragment key={j}>{j ? ' ' : null}<span className="db-kata">{[...k].map((h, l) => <b key={l} style={{ '--i': ke++ } as CSSProperties}>{h}<img src={BALOK.src} alt="" loading="lazy" draggable={false} /></b>)}</span></Fragment>)}</span>)}</p>
        <img className="db-tangkai" src={TANGKAI.iris.src} alt="" width={TANGKAI.iris.w} height={TANGKAI.iris.h} loading="lazy" draggable={false} />
        <img className="db-tangkai db-tangkai-bawah" src={TANGKAI.peoni.src} alt="" width={TANGKAI.peoni.w} height={TANGKAI.peoni.h} loading="lazy" draggable={false} />
      </div>
      <div className="db-contoh db-zaitun">
        {hadir ? <div className="db-tiba" role="status"><p>Terima kasih, <b>{tamu}</b>. Nama Anda sudah kami cetak di kertas ini.</p><KodeQr url={d.qrUrl} /></div> : null}
        {r.hasil === 'tidak' ? <p className="ad-pengantar">Terima kasih sudah memberi kabar, {tamu}. Doa Anda tetap kami nantikan.</p> : null}
        <IsianRsvp d={d} r={{ ...r, tamu }} ajakan="Bila Anda hadir, nama Anda kami cetak di kertas ini." />
      </div>
    </>
  );
}
