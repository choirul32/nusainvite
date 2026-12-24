'use client';

import { useRef } from 'react';
import HujanBunga, { type KendaliHujan } from '../adat/hujan-bunga';
import IsianRsvp, { KodeQr } from '../adat/isian-rsvp';
import { useRsvp } from '../adat/pakai-rsvp';
import { kurangiGerak } from '../popup-jawa/gerak';
import type { DataRsvp } from '../popup-jawa/tipe';
import { ROTI, SERPIH } from './aset';
import { bunyiDor, laguArak } from './bunyi';

/* RSVP: roti buaya, lambang kesetiaan. Nama tamu yang hadir ditulis di badannya. */
export default function Rsvp({ d }: { d: DataRsvp }) {
  const atas = useRef<HTMLDivElement>(null);
  const serpihan = useRef<KendaliHujan>(null);
  const r = useRsvp(d, () => {
    const l = atas.current?.clientWidth ?? 300;
    [0, 160, 300, 470].forEach((t, i) => setTimeout(() => { serpihan.current?.ledak(l * (0.2 + i * 0.2), 150, 12, 330, -Math.PI / 2); bunyiDor(); }, t));
    setTimeout(laguArak, 500);
    atas.current?.scrollIntoView({ behavior: kurangiGerak() ? 'auto' : 'smooth', block: 'center' });
  });
  const hadir = r.hasil === 'hadir';
  return (
    <>
      <div ref={atas} className={`pp-nampan${hadir ? ' pp-bernama' : ''}${r.baru ? ' pp-baru' : ''}`}>
        <div className="pp-roti">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={ROTI.src} alt="" width={ROTI.w} height={ROTI.h} loading="lazy" draggable={false} />
          {hadir ? (
            <svg viewBox="0 0 1000 199" role="img" aria-label={`Roti buaya bertuliskan ${r.tamu}`}>
              <text x="400" y="122" textLength={Math.min(385, r.tamu.length * 31)} lengthAdjust="spacingAndGlyphs">{r.tamu}</text>
            </svg>
          ) : null}
        </div>
        <HujanBunga ref={serpihan} butir={SERPIH} jumlah={0} turun={[150, 230]} mulai="manual" />
      </div>
      {hadir ? (
        <div className="pp-tiba" role="status">
          <p>Terima kasih, <b>{r.tamu}</b>. Roti buaya ini atas nama Anda. Sampai jumpa di hari bahagia.</p>
          <KodeQr url={d.qrUrl} />
        </div>
      ) : <p className="ad-pengantar">Roti buaya dibawa rombongan pengantin sebagai lambang kesetiaan.</p>}
      {r.hasil === 'tidak' ? <p className="ad-pengantar">Terima kasih sudah memberi kabar, {r.tamu}. Doa Anda tetap kami nantikan.</p> : null}
      <IsianRsvp d={d} r={r} ajakan="Bila Anda hadir, nama Anda ditulis di roti buaya ini." />
    </>
  );
}
