'use client';

import { useEffect, useRef } from 'react';
import IsianRsvp, { KodeQr } from '../adat/isian-rsvp';
import { useRsvp } from '../adat/pakai-rsvp';
import { kurangiGerak } from '../popup-jawa/gerak';
import type { DataRsvp } from '../popup-jawa/tipe';
import { barisNama } from '../taman/baris-nama';
import { dengung, kejutan, klik } from './bunyi';
import Kejar from './kejar';
import { Lampu, susunNama } from './lampu';
import Tokoh from './tokoh';

/** RSVP: nama tamu di papan lampu. Bohlamnya padam dulu, lalu menyala huruf demi huruf saat ia hadir. */
export default function Rsvp({ d }: { d: DataRsvp }) {
  const papan = useRef<HTMLDivElement>(null);
  const kanvas = useRef<HTMLCanvasElement>(null);
  const r = useRsvp(d, () => {
    klik(); dengung(); setTimeout(kejutan, 1700);
    papan.current?.scrollIntoView({ behavior: kurangiGerak() ? 'auto' : 'smooth', block: 'center' });
  });
  const { tamu, baru } = r;
  const hadir = r.hasil === 'hadir';
  /* Undangan umum tidak bisa menjawab, jadi papannya langsung menyala sebagai sambutan. */
  const nyala = hadir || r.umum;
  useEffect(() => {
    const el = kanvas.current;
    if (!el) return;
    let m: Lampu | null = null;
    let hidup = true;
    let jam: ReturnType<typeof setTimeout> | undefined;
    void (document.fonts?.load("400 60px 'PM Kavoon'", tamu) ?? Promise.resolve()).catch(() => null).then(() => {
      if (!hidup) return;
      const { susun, dasar } = susunNama(barisNama(tamu, 8), "'PM Kavoon', Georgia, serif", 1700);
      m = new Lampu(el, susun, dasar);
      if (!nyala) return;
      if (baru && !kurangiGerak()) jam = setTimeout(() => m?.nyalakan(), 500); else m.langsung();
    });
    return () => { hidup = false; clearTimeout(jam); m?.lepas(); };
  }, [nyala, tamu, baru]);
  return (
    <>
      <div ref={papan} className={`pm-papan pm-nama${nyala ? ' pm-hadir' : ''}`}>
        <Kejar />
        <p aria-hidden="true">{nyala ? 'Selamat datang' : 'Papan lampu untuk'}</p>
        <canvas ref={kanvas} role="img" aria-label={nyala ? `Nama ${tamu} menyala di papan lampu` : `Papan lampu bertuliskan ${tamu}, masih padam`} />
      </div>
      {hadir ? <div className="tm-tiba" role="status"><p>Terima kasih, <b>{tamu}</b>. Nama Anda sudah menyala di gerbang. Sampai jumpa di hari bahagia.</p><KodeQr url={d.qrUrl} /></div> : null}
      {r.hasil === 'tidak' ? <p className="ad-pengantar">Terima kasih sudah memberi kabar, {tamu}. Doa Anda tetap kami nantikan.</p> : null}
      <IsianRsvp d={d} r={r} ajakan="Bila Anda hadir, nama Anda menyala di papan ini." />
      <Tokoh siapa="trompet" />
    </>
  );
}
