'use client';
/* eslint-disable @next/next/no-img-element */

import { useRef } from 'react';
import IsianRsvp, { KodeQr } from '../adat/isian-rsvp';
import { useRsvp } from '../adat/pakai-rsvp';
import { kurangiGerak } from '../popup-jawa/gerak';
import type { DataRsvp } from '../popup-jawa/tipe';
import { SULAM } from './aset';
import { desir } from './bunyi';
import NamaSulam from './nama-sulam';

/** RSVP: nama tamu disulam putih di ujung kain setelah ia menyatakan hadir. */
export default function Rsvp({ d }: { d: DataRsvp }) {
  const kain = useRef<HTMLDivElement>(null);
  const r = useRsvp(d, () => { desir(0.5); kain.current?.scrollIntoView({ behavior: kurangiGerak() ? 'auto' : 'smooth', block: 'center' }); });
  const { tamu, baru } = r;
  const hadir = r.hasil === 'hadir';
  /* Undangan umum tidak bisa menjawab, jadi kainnya langsung tersulam sebagai sambutan. */
  const jadi = hadir || r.umum;
  return (
    <>
      <div ref={kain} className="ks-ujung">
        <img src={SULAM.src} alt="" width={SULAM.w} height={SULAM.h} loading="lazy" draggable={false} />
        <NamaSulam nama={tamu} jadi={jadi} gerak={baru} label={jadi ? `Nama ${tamu} tersulam di ujung kain` : `Pola sulaman nama ${tamu}, belum disulam`} />
      </div>
      {hadir ? <div className="ks-terima" role="status"><p>Terima kasih, <b>{tamu}</b>. Nama Anda sudah kami sulam di kain ini.</p><KodeQr url={d.qrUrl} /></div> : null}
      {r.hasil === 'tidak' ? <p className="ad-pengantar">Terima kasih sudah memberi kabar, {tamu}. Doa Anda tetap kami nantikan.</p> : null}
      <IsianRsvp d={d} r={r} ajakan="Bila Anda hadir, nama Anda kami sulam di kain ini." />
    </>
  );
}
