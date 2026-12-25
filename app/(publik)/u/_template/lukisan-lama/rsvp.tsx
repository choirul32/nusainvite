'use client';
/* eslint-disable @next/next/no-img-element */

import { useMemo, useRef, type CSSProperties } from 'react';
import IsianRsvp, { KodeQr } from '../adat/isian-rsvp';
import { useRsvp } from '../adat/pakai-rsvp';
import { sembur } from '../laris/sembur';
import { getar, kurangiGerak } from '../popup-jawa/gerak';
import type { DataRsvp } from '../popup-jawa/tipe';
import { barisNama } from '../taman/baris-nama';
import { PELAT, SEMBUR } from './aset';
import { denting, gores, kuningan } from './bunyi';
import { Mekar } from './hiasan';
import Lukisan from './lukisan';

/** RSVP: pelat kuningan di bawah lukisan. Saat tamu hadir, namanya diukir dan bunga di sampingnya mekar. */
export default function Rsvp({ d }: { d: DataRsvp }) {
  const el = useRef<HTMLDivElement>(null);
  const { tamu, ...r } = { ...useRsvp(d, () => {
    el.current?.scrollIntoView({ behavior: kurangiGerak() ? 'auto' : 'smooth', block: 'center' });
    if (kurangiGerak()) { kuningan(); return; }
    for (let i = 0; i < 16; i++) setTimeout(() => { gores(i); if (i % 3 === 0) getar(4); }, 450 + i * 110);
    setTimeout(() => { kuningan(2); denting(2); getar([10, 40, 18]); sembur(el.current, SEMBUR, { x: 50, y: 40, n: 20, jauh: 180 }); }, 2350);
  }) };
  const hadir = r.hasil === 'hadir';
  /* Undangan umum tidak bisa menjawab, jadi pelatnya langsung terukir sebagai sambutan. */
  const nyala = hadir || r.umum;
  const baris = useMemo(() => barisNama(tamu, tamu.length > 34 ? 20 : 13), [tamu]);
  return (
    <>
      <div ref={el} className="ll-tanda">
        <Lukisan kode="teal" kupu="biru" />
        <div className={`ll-pelat${baris.length > 2 ? ' ll-pelat-panjang' : ''}${nyala ? ' ll-terukir' : ''}${nyala && r.baru ? ' ll-mengukir' : ''}`} role="img" aria-label={nyala ? `Pelat kuningan bertuliskan nama ${tamu}` : `Pelat kuningan untuk ${tamu}, belum diukir`} style={{ '--panjang': Math.max(...baris.map((x) => x.length)), '--baris': baris.length } as CSSProperties}>
          <img src={PELAT.src} alt="" width={PELAT.w} height={PELAT.h} loading="lazy" draggable={false} />
          <div><p>Tamu kehormatan</p><p className="ll-nama-pelat">{baris.map((x, i) => <span key={i} style={{ '--i': i } as CSSProperties}>{x}</span>)}</p></div>
          <i aria-hidden="true" />
        </div>
        <Mekar bunga="peoni" buka={nyala} gaya={{ left: 'calc(50% - min(47.5vw, 208px))', bottom: '86px', rotate: '-15deg', '--tunda': r.baru ? '1.6s' : '.3s' }} />
        <Mekar bunga="tulip" buka={nyala} gaya={{ right: 'calc(50% - min(47.5vw, 208px))', bottom: '86px', rotate: '15deg', '--tunda': r.baru ? '2s' : '.6s' }} />
      </div>
      <div className="ll-label"><div className="ll-isi">
        {hadir ? <div className="ll-tiba" role="status"><p>Terima kasih, <b>{tamu}</b>. Nama Anda sudah kami ukir di pelat ini.</p><KodeQr url={d.qrUrl} /></div> : null}
        {r.hasil === 'tidak' ? <p className="ad-pengantar">Terima kasih sudah memberi kabar, {tamu}. Doa Anda tetap kami nantikan.</p> : null}
        <IsianRsvp d={d} r={{ ...r, tamu }} ajakan="Bila Anda hadir, nama Anda kami ukir di pelat ini." />
      </div></div>
    </>
  );
}
