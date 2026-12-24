'use client';
/* eslint-disable @next/next/no-img-element */

import { useRef, type CSSProperties } from 'react';
import HujanBunga, { type KendaliHujan } from '../adat/hujan-bunga';
import IsianRsvp, { KodeQr } from '../adat/isian-rsvp';
import { useRsvp } from '../adat/pakai-rsvp';
import { kurangiGerak } from '../popup-jawa/gerak';
import type { DataRsvp } from '../popup-jawa/tipe';
import { JATUH, POT, SEMAK } from './aset';
import { suara } from './bunyi';

/** RSVP: nama tamu tertulis di pot; mawarnya tumbuh ketika tamu menyatakan hadir. */
export default function Rsvp({ d }: { d: DataRsvp }) {
  const atas = useRef<HTMLDivElement>(null);
  const hujan = useRef<KendaliHujan>(null);
  const r = useRsvp(d, () => {
    suara.mekar();
    atas.current?.scrollIntoView({ behavior: kurangiGerak() ? 'auto' : 'smooth', block: 'center' });
    setTimeout(() => hujan.current?.ledak((atas.current?.clientWidth ?? 300) / 2, 130, 34, 300), 1300);
  });
  const hadir = r.hasil === 'hadir';
  return (
    <>
      <div ref={atas} className={`rm-pot${hadir ? ' rm-tumbuh' : ''}`}>
        <img className="rm-semak" src={SEMAK.src} alt="" width={SEMAK.w} height={SEMAK.h} loading="lazy" draggable={false} />
        <img src={POT.src} alt="" width={POT.w} height={POT.h} loading="lazy" draggable={false} />
        <p style={{ '--huruf': Math.max(9, (hadir ? r.tamu : 'nama Anda').length) } as CSSProperties}>{hadir ? r.tamu : 'nama Anda'}</p>
        <HujanBunga ref={hujan} butir={JATUH} jumlah={0} turun={[70, 120]} mulai="manual" />
      </div>
      {hadir ? <div className="tm-tiba" role="status"><p>Terima kasih, <b>{r.tamu}</b>. Mawar Anda sudah tumbuh di rumah kaca kami. Sampai jumpa di hari bahagia.</p><KodeQr url={d.qrUrl} /></div> : null}
      {r.hasil === 'tidak' ? <p className="ad-pengantar">Terima kasih sudah memberi kabar, {r.tamu}. Doa Anda tetap kami nantikan.</p> : null}
      <IsianRsvp d={d} r={r} ajakan="Bila Anda hadir, serumpun mawar tumbuh di pot bernama Anda." />
    </>
  );
}
