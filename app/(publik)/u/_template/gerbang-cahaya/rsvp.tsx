'use client';
/* eslint-disable @next/next/no-img-element */

import { useEffect, useRef, type CSSProperties } from 'react';
import IsianRsvp, { KodeQr } from '../adat/isian-rsvp';
import { useRsvp } from '../adat/pakai-rsvp';
import { ukur } from '../adat/umum';
import { useAyun } from '../laris/ayun';
import { kurangiGerak } from '../popup-jawa/gerak';
import type { DataRsvp } from '../popup-jawa/tipe';
import { CAHAYA, GANTUNG, LENTERA } from './aset';
import { rantai, suara } from './bunyi';

/** Lentera gantung kecil yang ikut berayun saat didorong. */
function Kecil({ i, nyala }: { i: number; nyala: boolean }) {
  const el = useRef<HTMLButtonElement>(null);
  const { dorong } = useAyun(el, { kaku: 26 });
  const g = GANTUNG[i];
  return <button ref={el} type="button" tabIndex={-1} aria-hidden="true" className={`gc-kecil gc-kecil-${i}${nyala ? ' gc-nyalakan' : ''}`} onClick={() => { dorong(i % 2 ? -3 : 3); rantai(); }}><img src={g.src} alt="" width={g.w} height={g.h} loading="lazy" draggable={false} /></button>;
}

/** Serambi: lentera bernama tamu. Redup dulu, lalu naik, menyala, dan berayun saat ia menyatakan hadir. */
export default function Rsvp({ d }: { d: DataRsvp }) {
  const serambi = useRef<HTMLDivElement>(null);
  const lampu = useRef<HTMLDivElement>(null);
  const { dorong, jari } = useAyun(lampu, { kaku: 15, redam: 0.6, batas: 0.42 });
  const r = useRsvp(d, () => {
    rantai(); setTimeout(suara.mekar, 700);
    serambi.current?.scrollIntoView({ behavior: kurangiGerak() ? 'auto' : 'smooth', block: 'center' });
  });
  const { tamu, baru } = r;
  const hadir = r.hasil === 'hadir';
  /* Undangan umum tidak bisa menjawab, jadi lenteranya langsung menyala sebagai sambutan. */
  const nyala = hadir || r.umum;
  useEffect(() => { if (!baru) return; const j = setTimeout(() => dorong(2.2), 900); return () => clearTimeout(j); }, [baru, dorong]);
  return (
    <>
      <div ref={serambi} className={`gc-serambi tm-tanpa-ketuk${nyala ? ' gc-hadir' : ''}`}>
        <i className="gc-serambi-dinding" aria-hidden="true" />
        <img className="gc-tumpah" src={CAHAYA.pagi} alt="" width={560} height={560} loading="lazy" draggable={false} />
        <Kecil i={0} nyala={nyala} /><Kecil i={1} nyala={nyala} />
        <div ref={lampu} className="gc-lentera" {...jari} role="img" aria-label={nyala ? `Lentera ${tamu} menyala di serambi` : `Lentera bernama ${tamu}, belum menyala`}>
          <i className="gc-rantai" aria-hidden="true" />
          <img src={LENTERA.src} alt="" width={LENTERA.w} height={LENTERA.h} loading="lazy" draggable={false} />
          <span aria-hidden="true" className={tamu.length > 26 ? 'gc-padat' : undefined} style={{ ...ukur(tamu), '--banyak': tamu.length } as CSSProperties}>{tamu}</span>
        </div>
      </div>
      {hadir ? <div className="gc-tiba" role="status"><p>Terima kasih, <b>{tamu}</b>. Lentera Anda sudah tergantung di serambi kami.</p><KodeQr url={d.qrUrl} /></div> : null}
      {r.hasil === 'tidak' ? <p className="ad-pengantar">Terima kasih sudah memberi kabar, {tamu}. Doa Anda tetap kami nantikan.</p> : null}
      <div className="gc-kartu"><IsianRsvp d={d} r={r} ajakan="Bila Anda hadir, lentera ini kami nyalakan untuk Anda." /></div>
    </>
  );
}
