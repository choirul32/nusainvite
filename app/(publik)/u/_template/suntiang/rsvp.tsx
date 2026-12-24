'use client';

import { useEffect, useRef } from 'react';
import IsianRsvp, { KodeQr } from '../adat/isian-rsvp';
import { useRsvp } from '../adat/pakai-rsvp';
import { kurangiGerak } from '../popup-jawa/gerak';
import type { DataRsvp } from '../popup-jawa/tipe';
import { bunyiHadir, gemerincing } from './bunyi';
import { Mahkota as Mesin } from './mesin';

/* RSVP: suntiang yang puncaknya masih kosong. Tamu yang hadir menjadi bunga terakhir di puncaknya. */
export default function Rsvp({ d }: { d: DataRsvp }) {
  const atas = useRef<HTMLDivElement>(null);
  const kanvas = useRef<HTMLCanvasElement>(null);
  const mesin = useRef<Mesin | null>(null);
  const r = useRsvp(d, () => {
    bunyiHadir();
    mesin.current?.tanamTamu(kurangiGerak());
    atas.current?.scrollIntoView({ behavior: kurangiGerak() ? 'auto' : 'smooth', block: 'center' });
  });
  const hadir = r.hasil === 'hadir';
  const awal = useRef(hadir);
  useEffect(() => {
    if (!kanvas.current) return;
    const m = new Mesin(kanvas.current);
    m.penuhkan();
    if (awal.current) m.tanamTamu(true);
    m.hidupkan(!kurangiGerak());
    mesin.current = m;
    return () => { m.lepas(); mesin.current = null; };
  }, []);
  return (
    <>
      <div ref={atas} className={`mn-suntiangku${hadir ? ' mn-hadir' : ''}`}>
        <canvas ref={kanvas} aria-hidden="true" onPointerDown={() => { mesin.current?.hentak(15); gemerincing(); }} />
        <p className="mn-emas">{hadir ? r.tamu : 'Satu bunga lagi'}</p>
      </div>
      {hadir ? (
        <div className="mn-tiba" role="status">
          <p>Tarimo kasih, <b>{r.tamu}</b>. Bunga di puncak suntiang ini untuk Anda. Sampai jumpa di hari bahagia.</p>
          <KodeQr url={d.qrUrl} />
        </div>
      ) : null}
      {r.hasil === 'tidak' ? <p className="ad-pengantar">Terima kasih sudah memberi kabar, {r.tamu}. Doa Anda tetap kami nantikan.</p> : null}
      <IsianRsvp d={d} r={r} ajakan="Puncak suntiang ini masih kosong. Bila Anda hadir, bunga terakhirnya untuk Anda." />
    </>
  );
}
