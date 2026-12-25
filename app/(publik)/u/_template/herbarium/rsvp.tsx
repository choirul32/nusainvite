'use client';
/* eslint-disable @next/next/no-img-element */

import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import IsianRsvp, { KodeQr } from '../adat/isian-rsvp';
import { useRsvp } from '../adat/pakai-rsvp';
import { sembur } from '../laris/sembur';
import { getar, kurangiGerak } from '../popup-jawa/gerak';
import type { DataRsvp } from '../popup-jawa/tipe';
import { barisNama } from '../taman/baris-nama';
import { JARUM, SEMBUR, TANGKAI } from './aset';
import { benang, denting } from './bunyi';
import Kartu from './kartu';

/** Lama menjahit satu keliling label; sama dengan --jahit di isi.css. */
const JAHIT = 2600;

/** RSVP: label koleksi bernama tamu. Saat ia hadir, labelnya dijahit ke lembar lalu namanya ditulis tangan. */
export default function Rsvp({ d }: { d: DataRsvp }) {
  const el = useRef<HTMLDivElement>(null);
  const [kotak, setKotak] = useState({ l: 0, t: 0 });
  const { tamu, ...r } = { ...useRsvp(d, () => {
    el.current?.scrollIntoView({ behavior: kurangiGerak() ? 'auto' : 'smooth', block: 'center' });
    if (kurangiGerak()) { denting(); return; }
    for (let i = 0; i < 14; i++) setTimeout(() => { benang(i); if (i % 2 === 0) getar(4); }, 400 + (i * JAHIT) / 14);
    setTimeout(() => { denting(1); getar([10, 40, 18]); sembur(el.current, SEMBUR, { x: 50, y: 46, n: 20, jauh: 170 }); }, 500 + JAHIT);
  }) };
  const hadir = r.hasil === 'hadir';
  /* Undangan umum tidak bisa menjawab, jadi labelnya langsung terjahit sebagai sambutan. */
  const nyala = hadir || r.umum;
  const baris = useMemo(() => barisNama(tamu, tamu.length > 34 ? 20 : 14), [tamu]);
  useEffect(() => {
    const x = el.current;
    if (!x) return;
    const ro = new ResizeObserver(() => setKotak({ l: x.clientWidth, t: x.clientHeight }));
    ro.observe(x);
    return () => ro.disconnect();
  }, []);
  const { l, t } = kotak;
  const keliling = `M12 12H${l - 12}V${t - 12}H12Z`;
  return (
    <>
      <div
        ref={el} className={`hb-label${tamu.length > 34 ? ' hb-label-panjang' : ''}${nyala ? ' hb-terjahit' : ''}${nyala && r.baru ? ' hb-menjahit' : ''}`} role="img"
        aria-label={nyala ? `Label koleksi atas nama ${tamu}, sudah dijahit ke lembar` : `Label koleksi atas nama ${tamu}, belum dijahit`}
        style={{ '--panjang': Math.max(...baris.map((x) => x.length)), '--jalur': `path('${keliling}')` } as CSSProperties}
      >
        <img className="hb-label-bunga" src={TANGKAI.delfin.src} alt="" width={TANGKAI.delfin.w} height={TANGKAI.delfin.h} loading="lazy" draggable={false} />
        <p>Dikoleksi untuk</p>
        <p className="hb-tulis">{baris.map((x, i) => <span key={i} style={{ '--i': i } as CSSProperties}>{x}</span>)}</p>
        {l ? <svg viewBox={`0 0 ${l} ${t}`} width={l} height={t} aria-hidden="true"><defs><mask id="hb-jahit" maskUnits="userSpaceOnUse" x="0" y="0" width={l} height={t}><path className="hb-jalur" d={keliling} pathLength={1} fill="none" stroke="#fff" strokeWidth="14" /></mask></defs><path className="hb-lubang" d={keliling} /><g mask="url(#hb-jahit)"><path className="hb-bayang" d={keliling} /><path className="hb-benang" d={keliling} /></g></svg> : null}
        <img className="hb-jarum" src={JARUM.src} alt="" width={JARUM.w} height={JARUM.h} loading="lazy" draggable={false} />
      </div>
      <Kartu pasang="klip">
        {hadir ? <div className="hb-tiba" role="status"><p>Terima kasih, <b>{tamu}</b>. Label Anda sudah kami jahit di lembar ini.</p><KodeQr url={d.qrUrl} /></div> : null}
        {r.hasil === 'tidak' ? <p className="ad-pengantar">Terima kasih sudah memberi kabar, {tamu}. Doa Anda tetap kami nantikan.</p> : null}
        <IsianRsvp d={d} r={{ ...r, tamu }} ajakan="Bila Anda hadir, label bernama Anda kami jahit di lembar ini." />
      </Kartu>
    </>
  );
}
