'use client';
/* eslint-disable @next/next/no-img-element */

import { useMemo, useRef, type CSSProperties } from 'react';
import IsianRsvp, { KodeQr } from '../adat/isian-rsvp';
import { useRsvp } from '../adat/pakai-rsvp';
import { sembur } from '../laris/sembur';
import { getar, kurangiGerak } from '../popup-jawa/gerak';
import type { DataRsvp } from '../popup-jawa/tipe';
import { barisNama } from '../taman/baris-nama';
import { PAHAT, SEMBUR_EMAS, SEMBUR_SERPIH } from './aset';
import { denting, ketuk } from './bunyi';
import { Papan } from './papan';
import Relief from './relief';

const LAMA = 2600;

/** RSVP: nama tamu tergaris pensil di papan. Saat ia hadir, namanya dipahat huruf demi huruf lalu disepuh. */
export default function Rsvp({ d }: { d: DataRsvp }) {
  const el = useRef<HTMLDivElement>(null);
  const r = useRsvp(d, () => {
    el.current?.scrollIntoView({ behavior: kurangiGerak() ? 'auto' : 'smooth', block: 'center' });
    if (kurangiGerak()) { denting(); return; }
    for (let i = 0; i < 11; i++) setTimeout(() => { ketuk(i); if (i % 2) sembur(el.current, SEMBUR_SERPIH, { x: 16 + ((i % 6) / 5) * 68, y: i < 6 ? 40 : 62, n: 5, jauh: 80 }); }, 250 + i * (LAMA / 11));
    setTimeout(() => { denting(1); getar([10, 40, 18]); sembur(el.current, SEMBUR_EMAS, { x: 50, y: 46, n: 20, jauh: 170 }); }, LAMA + 350);
  });
  const { tamu } = r;
  const hadir = r.hasil === 'hadir';
  /* Undangan umum tidak bisa menjawab, jadi papannya langsung jadi sebagai sambutan. */
  const nyala = hadir || r.umum;
  const baris = useMemo(() => barisNama(tamu, tamu.length > 34 ? 19 : 12), [tamu]);
  return (
    <>
      <div ref={el} className={`uj-nama${nyala && r.baru ? ' uj-memahat' : ''}`} style={{ '--baris': baris.length, '--lama': `${LAMA}ms` } as CSSProperties} role="img" aria-label={nyala ? `Nama ${tamu} terpahat di papan jati` : `Nama ${tamu} tergaris pensil di papan jati, belum dipahat`}>
        <Relief b={{ jenis: 'nama', baris }} pahat={nyala ? (r.baru ? 'mulai' : 'jadi') : 'tunggu'} lama={LAMA} />
        <img src={PAHAT.src} alt="" width={PAHAT.w} height={PAHAT.h} loading="lazy" draggable={false} />
      </div>
      <Papan o={{ pita: 'awan', rumpun: [], benih: 41, l: 20 }}>
        {hadir ? <div className="uj-tiba" role="status"><p>Terima kasih, <b>{tamu}</b>. Nama Anda sudah kami pahat di papan ini.</p><KodeQr url={d.qrUrl} /></div> : null}
        {r.hasil === 'tidak' ? <p className="ad-pengantar">Terima kasih sudah memberi kabar, {tamu}. Doa Anda tetap kami nantikan.</p> : null}
        <IsianRsvp d={d} r={r} ajakan="Bila Anda hadir, nama Anda kami pahat di papan ini." />
      </Papan>
    </>
  );
}
