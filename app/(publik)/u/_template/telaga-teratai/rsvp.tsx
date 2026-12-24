'use client';
/* eslint-disable @next/next/no-img-element */

import { useRef, type CSSProperties } from 'react';
import HujanBunga, { type KendaliHujan } from '../adat/hujan-bunga';
import IsianRsvp, { KodeQr } from '../adat/isian-rsvp';
import { useRsvp } from '../adat/pakai-rsvp';
import { kurangiGerak } from '../popup-jawa/gerak';
import type { DataRsvp } from '../popup-jawa/tipe';
import { JATUH, LENTERA } from './aset';
import { suara, tetes } from './bunyi';

/** RSVP: lentera teratai bernama tamu dihanyutkan ke tengah telaga dan menyala. */
export default function Rsvp({ d }: { d: DataRsvp }) {
  const atas = useRef<HTMLDivElement>(null);
  const hujan = useRef<KendaliHujan>(null);
  const r = useRsvp(d, () => {
    tetes(2); setTimeout(suara.mekar, 900);
    atas.current?.scrollIntoView({ behavior: kurangiGerak() ? 'auto' : 'smooth', block: 'center' });
    setTimeout(() => hujan.current?.ledak((atas.current?.clientWidth ?? 300) / 2, 150, 26, 240), 1500);
  });
  const hadir = r.hasil === 'hadir';
  const nama = hadir ? r.tamu : 'nama Anda';
  return (
    <>
      <div ref={atas} className={`tt-hanyut${hadir ? ' tt-nyala' : ''}`}>
        {[1, 2, 3].map((n) => <img key={n} className={`tt-kawan tt-kawan-${n}`} src={LENTERA.src} alt="" loading="lazy" draggable={false} aria-hidden="true" />)}
        <div className="tt-milik">
          <img src={LENTERA.src} alt="" width={LENTERA.w} height={LENTERA.h} loading="lazy" draggable={false} />
          <p style={{ '--huruf': Math.max(10, nama.length) } as CSSProperties}>{nama}</p>
        </div>
        <HujanBunga ref={hujan} butir={JATUH} jumlah={0} turun={[60, 100]} mulai="manual" />
      </div>
      {hadir ? <div className="tm-tiba" role="status"><p>Terima kasih, <b>{r.tamu}</b>. Lentera Anda sudah hanyut ke tengah telaga. Sampai jumpa di hari bahagia.</p><KodeQr url={d.qrUrl} /></div> : null}
      {r.hasil === 'tidak' ? <p className="ad-pengantar">Terima kasih sudah memberi kabar, {r.tamu}. Doa Anda tetap kami nantikan.</p> : null}
      <IsianRsvp d={d} r={r} ajakan="Bila Anda hadir, lentera bernama Anda dihanyutkan ke telaga." />
    </>
  );
}
