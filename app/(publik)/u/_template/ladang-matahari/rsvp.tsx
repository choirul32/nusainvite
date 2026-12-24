'use client';
/* eslint-disable @next/next/no-img-element */

import { useRef, type CSSProperties } from 'react';
import HujanBunga, { type KendaliHujan } from '../adat/hujan-bunga';
import IsianRsvp, { KodeQr } from '../adat/isian-rsvp';
import { useRsvp } from '../adat/pakai-rsvp';
import { kurangiGerak } from '../popup-jawa/gerak';
import type { DataRsvp } from '../popup-jawa/tipe';
import { BATANG, JATUH, MATAHARI, PAPAN } from './aset';
import { suara } from './bunyi';

const TUMBUH = [[10, 300, 92], [27, 372, 78], [74, 356, 80], [91, 286, 96]];

/** RSVP: nama tamu di papan ladang; bunga matahari tumbuh mengelilinginya saat tamu menyatakan hadir. */
export default function Rsvp({ d }: { d: DataRsvp }) {
  const atas = useRef<HTMLDivElement>(null);
  const hujan = useRef<KendaliHujan>(null);
  const r = useRsvp(d, () => {
    suara.mekar(); setTimeout(suara.mekar, 800);
    atas.current?.scrollIntoView({ behavior: kurangiGerak() ? 'auto' : 'smooth', block: 'center' });
    setTimeout(() => hujan.current?.ledak((atas.current?.clientWidth ?? 300) / 2, 150, 36, 330), 1500);
  });
  const hadir = r.hasil === 'hadir';
  const nama = hadir ? r.tamu : 'nama Anda';
  return (
    <>
      <div ref={atas} className={`lm-papan${hadir ? ' lm-subur' : ''}`}>
        {TUMBUH.map(([x, t, u], i) => <div key={x} className="lm-batang" style={{ left: `${x}%`, height: t, '--u': `${u}px`, '--i': i } as CSSProperties}><img src={BATANG.src} alt="" loading="lazy" draggable={false} /><img src={MATAHARI.src} alt="" loading="lazy" draggable={false} /></div>)}
        <div className="lm-kayu">
          <img src={PAPAN.src} alt="" width={PAPAN.w} height={PAPAN.h} loading="lazy" draggable={false} />
          <p style={{ '--huruf': Math.max(9, nama.length) } as CSSProperties}>{nama}</p>
        </div>
        <HujanBunga ref={hujan} butir={JATUH} jumlah={0} turun={[70, 120]} mulai="manual" />
      </div>
      {hadir ? <div className="tm-tiba" role="status"><p>Terima kasih, <b>{r.tamu}</b>. Nama Anda sudah terpasang di ladang kami. Sampai jumpa di hari bahagia.</p><KodeQr url={d.qrUrl} /></div> : null}
      {r.hasil === 'tidak' ? <p className="ad-pengantar">Terima kasih sudah memberi kabar, {r.tamu}. Doa Anda tetap kami nantikan.</p> : null}
      <IsianRsvp d={d} r={r} ajakan="Bila Anda hadir, bunga matahari tumbuh di sekeliling papan nama Anda." />
    </>
  );
}
