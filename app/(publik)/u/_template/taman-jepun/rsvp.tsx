'use client';

import { Fragment, useRef, type CSSProperties } from 'react';
import IsianRsvp, { KodeQr } from '../adat/isian-rsvp';
import { useRsvp } from '../adat/pakai-rsvp';
import Rumpun from '../adat/rumpun';
import { kurangiGerak } from '../popup-jawa/gerak';
import type { DataRsvp } from '../popup-jawa/tipe';
import { UJUNG } from './aset';
import { bunyiHadir } from './bunyi';

/* RSVP: selembar lontar kosong. Begitu tamu hadir, namanya tergores huruf demi huruf dan jepun mekar di
   kedua ujungnya. */
export default function Rsvp({ d }: { d: DataRsvp }) {
  const atas = useRef<HTMLDivElement>(null);
  const r = useRsvp(d, () => {
    bunyiHadir();
    atas.current?.scrollIntoView({ behavior: kurangiGerak() ? 'auto' : 'smooth', block: 'center' });
  });
  const hadir = r.hasil === 'hadir';
  let n = 0;
  return (
    <>
      <div ref={atas} className={`tj-lembar${hadir ? ' tj-tergores' : ''}${r.baru ? ' tj-baru' : ''}`}>
        <p className="tj-gores" style={{ '--huruf': Math.max(10, r.tamu.length) } as CSSProperties} aria-label={hadir ? r.tamu : undefined}>
          {hadir ? r.tamu.split(/\s+/).map((kata, k) => (
            <Fragment key={k}>{k ? ' ' : null}<span aria-hidden="true">{[...kata].map((h, i) => <b key={i} style={{ '--i': n++ } as CSSProperties}>{h}</b>)}</span></Fragment>
          )) : <span className="tj-samar">nama Anda di sini</span>}
        </p>
        {hadir ? <Rumpun helai={UJUNG} kelas="tj-ujung" jeda={180} mulai={r.baru ? 900 : 0} /> : null}
      </div>
      {hadir ? (
        <div className="tj-tiba" role="status">
          <p>Matur suksma, <b>{r.tamu}</b>. Nama Anda sudah tergores di lontar kami. Sampai jumpa di hari bahagia.</p>
          <KodeQr url={d.qrUrl} />
        </div>
      ) : null}
      {r.hasil === 'tidak' ? <p className="ad-pengantar">Terima kasih sudah memberi kabar, {r.tamu}. Doa Anda tetap kami nantikan.</p> : null}
      <IsianRsvp d={d} r={r} ajakan="Bila Anda hadir, nama Anda digores di daun lontar ini." />
    </>
  );
}
