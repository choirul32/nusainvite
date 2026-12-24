'use client';
/* eslint-disable @next/next/no-img-element */

import { useRef, type CSSProperties } from 'react';
import HujanBunga, { type KendaliHujan } from '../adat/hujan-bunga';
import IsianRsvp, { KodeQr } from '../adat/isian-rsvp';
import { useRsvp } from '../adat/pakai-rsvp';
import { kurangiGerak } from '../popup-jawa/gerak';
import type { DataRsvp } from '../popup-jawa/tipe';
import { ANGGREK, CATTLEYA, JATUH, KUPU, PAPAN, PUTIH } from './aset';
import { gemerisik, suara } from './bunyi';

/** RSVP: papan kayu bernama tamu diturunkan sulur ke tengah anggrek; kupu-kupu hinggap di atasnya. */
export default function Rsvp({ d }: { d: DataRsvp }) {
  const atas = useRef<HTMLDivElement>(null);
  const hujan = useRef<KendaliHujan>(null);
  const r = useRsvp(d, () => {
    gemerisik(); setTimeout(suara.mekar, 700);
    atas.current?.scrollIntoView({ behavior: kurangiGerak() ? 'auto' : 'smooth', block: 'center' });
    setTimeout(() => hujan.current?.ledak((atas.current?.clientWidth ?? 300) / 2, 270, 32, 300), 1200);
  });
  const hadir = r.hasil === 'hadir';
  const nama = hadir ? r.tamu : 'nama Anda';
  return (
    <>
      <div ref={atas} className={`ra-gantung${hadir ? ' ra-turun' : ''}`}>
        <div className="ra-papan">
          <img src={PAPAN.src} alt="" width={PAPAN.w} height={PAPAN.h} loading="lazy" draggable={false} />
          <p style={{ '--huruf': Math.max(8, nama.length) } as CSSProperties}>{nama}</p>
          {[ANGGREK, PUTIH, CATTLEYA, ANGGREK].map((g, i) => <img key={i} className={`ra-mekar ra-mekar-${i + 1}`} src={g.src} alt="" loading="lazy" draggable={false} />)}
          {KUPU.slice(0, 3).map((g, i) => <i key={g.src} className={`ra-hinggap ra-hinggap-${i + 1}`} aria-hidden="true"><img src={g.src} alt="" loading="lazy" draggable={false} /></i>)}
        </div>
        <HujanBunga ref={hujan} butir={JATUH} jumlah={0} turun={[70, 120]} mulai="manual" />
      </div>
      {hadir ? <div className="tm-tiba" role="status"><p>Terima kasih, <b>{r.tamu}</b>. Papan nama Anda sudah tergantung di antara anggrek. Sampai jumpa di hari bahagia.</p><KodeQr url={d.qrUrl} /></div> : null}
      {r.hasil === 'tidak' ? <p className="ad-pengantar">Terima kasih sudah memberi kabar, {r.tamu}. Doa Anda tetap kami nantikan.</p> : null}
      <IsianRsvp d={d} r={r} ajakan="Bila Anda hadir, papan nama Anda diturunkan ke tengah anggrek." />
    </>
  );
}
