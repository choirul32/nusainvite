'use client';
/* eslint-disable @next/next/no-img-element */

import { useRef, type CSSProperties } from 'react';
import IsianRsvp, { KodeQr } from '../adat/isian-rsvp';
import { useRsvp } from '../adat/pakai-rsvp';
import { sembur } from '../laris/sembur';
import { getar, kurangiGerak } from '../popup-jawa/gerak';
import type { DataRsvp } from '../popup-jawa/tipe';
import { barisNama } from '../taman/baris-nama';
import { PELAT, SEMBUR } from './aset';
import { denting, gores } from './bunyi';
import { Lantai, Papan } from './lantai';

/** RSVP: pelat kuningan bertanda pensil nama tamu. Saat ia hadir, namanya digurat huruf demi huruf. */
export default function Rsvp({ d }: { d: DataRsvp }) {
  const el = useRef<HTMLDivElement>(null);
  const r = useRsvp(d, () => {
    gores(9); setTimeout(() => { denting(); getar([10, 40, 18]); sembur(el.current, SEMBUR, { x: 50, y: 50, n: 18, jauh: 170 }); }, kurangiGerak() ? 0 : 1900);
    el.current?.scrollIntoView({ behavior: kurangiGerak() ? 'auto' : 'smooth', block: 'center' });
  });
  const { tamu } = r;
  const hadir = r.hasil === 'hadir';
  /* Undangan umum tidak bisa menjawab, jadi pelatnya langsung tergurat sebagai sambutan. */
  const jadi = hadir || r.umum;
  const baris = barisNama(tamu, tamu.length > 34 ? 18 : 13);
  const panjang = Math.max(...baris.map((b) => b.length));
  return (
    <>
      <Lantai pintu="bangau">
        <div ref={el} className={`me-pelat${jadi ? ' me-jadi' : ''}${jadi && r.baru ? ' me-gurat' : ''}`} role="img" aria-label={jadi ? `Nama ${tamu} tergurat di pelat kuningan` : `Pelat kuningan bertanda nama ${tamu}, belum digurat`}>
          <img src={PELAT.src} alt="" width={PELAT.w} height={PELAT.h} loading="lazy" draggable={false} />
          <p style={{ '--huruf': Math.max(panjang, 6), '--baris': baris.length } as CSSProperties}>
            <small>{jadi ? 'Tamu kehormatan' : 'Disiapkan untuk'}</small>
            {baris.map((b, i) => <span key={i} style={{ '--i': i } as CSSProperties} data-teks={b}>{b}</span>)}
          </p>
        </div>
      </Lantai>
      <Papan kelas="me-sambung">
        {hadir ? <div className="me-tiba" role="status"><p>Terima kasih, <b>{tamu}</b>. Nama Anda sudah kami gurat di pelat ini.</p><KodeQr url={d.qrUrl} /></div> : null}
        {r.hasil === 'tidak' ? <p className="ad-pengantar">Terima kasih sudah memberi kabar, {tamu}. Doa Anda tetap kami nantikan.</p> : null}
        <IsianRsvp d={d} r={r} ajakan="Bila Anda hadir, nama Anda kami gurat di pelat kuningan ini." />
      </Papan>
    </>
  );
}
