'use client';
/* eslint-disable @next/next/no-img-element */

import { Fragment, useMemo, useRef, type CSSProperties } from 'react';
import IsianRsvp, { KodeQr } from '../adat/isian-rsvp';
import { useRsvp } from '../adat/pakai-rsvp';
import { sembur } from '../laris/sembur';
import { getar, kurangiGerak } from '../popup-jawa/gerak';
import type { DataRsvp } from '../popup-jawa/tipe';
import { barisNama } from '../taman/baris-nama';
import { CANTING, SEMBUR } from './aset';
import { canting, cebur, denting } from './bunyi';

const jedaHuruf = (n: number) => Math.min(150, 2000 / n);

/** RSVP: nama tamu baru digaris. Saat ia hadir, canting mengisi hurufnya satu per satu, lalu kainnya dicelup merah. */
export default function Rsvp({ d }: { d: DataRsvp }) {
  const el = useRef<HTMLDivElement>(null);
  const { tamu, ...r } = { ...useRsvp(d, () => {
    el.current?.scrollIntoView({ behavior: kurangiGerak() ? 'auto' : 'smooth', block: 'center' });
    if (kurangiGerak()) { denting(); return; }
    const n = [...(d.namaTamu || 'Tamu').replace(/\s/g, '')].length;
    for (let i = 0; i < n; i++) setTimeout(() => { canting(i); if (i % 2 === 0) getar(5); }, 420 + i * jedaHuruf(n));
    setTimeout(cebur, 780 + n * jedaHuruf(n));
    setTimeout(() => { denting(1); getar([10, 40, 18]); sembur(el.current, SEMBUR, { x: 50, y: 46, n: 20, jauh: 170 }); }, 1900 + n * jedaHuruf(n));
  }) };
  const hadir = r.hasil === 'hadir';
  /* Undangan umum tidak bisa menjawab, jadi namanya langsung jadi sebagai sambutan. */
  const nyala = hadir || r.umum;
  const baris = useMemo(() => barisNama(tamu, tamu.length > 34 ? 19 : 12), [tamu]);
  const n = [...tamu.replace(/\s/g, '')].length;
  const tulis = (alat: boolean) => {
    let ke = 0;
    return <p>{baris.map((x, i) => <span key={i}>{x.split(' ').map((k, j) => <Fragment key={j}>{j ? ' ' : null}<span className="bb-kata">{[...k].map((h, l) => <b key={l} style={{ '--i': ke++ } as CSSProperties}>{h}{alat ? <img src={CANTING.src} alt="" loading="lazy" draggable={false} /> : null}</b>)}</span></Fragment>)}</span>)}</p>;
  };
  return (
    <>
      <div
        ref={el} className={`bb-nama${tamu.length > 34 ? ' bb-nama-panjang' : ''}${nyala ? ' bb-jadi' : ''}${nyala && r.baru ? ' bb-menulis' : ''}`} role="img"
        aria-label={nyala ? `Nama ${tamu} tertulis putih di kain merah` : `Nama ${tamu} baru digaris di kain putih`}
        style={{ '--panjang': Math.max(...baris.map((x) => x.length)), '--jeda': `${jedaHuruf(n)}ms`, '--n': n } as CSSProperties}
      >
        {tulis(true)}
        <div className="bb-nama-celup" aria-hidden="true"><div>{tulis(false)}</div></div>
      </div>
      <div className="bb-mori bb-toska">
        {hadir ? <div className="bb-tiba" role="status"><p>Terima kasih, <b>{tamu}</b>. Nama Anda sudah kami batik di kain ini.</p><KodeQr url={d.qrUrl} /></div> : null}
        {r.hasil === 'tidak' ? <p className="ad-pengantar">Terima kasih sudah memberi kabar, {tamu}. Doa Anda tetap kami nantikan.</p> : null}
        <IsianRsvp d={d} r={{ ...r, tamu }} ajakan="Bila Anda hadir, nama Anda kami batik di kain ini." />
      </div>
    </>
  );
}
