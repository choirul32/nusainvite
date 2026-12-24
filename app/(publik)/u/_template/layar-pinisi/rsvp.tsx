'use client';

import { useEffect, useRef } from 'react';
import IsianRsvp, { KodeQr } from '../adat/isian-rsvp';
import { useRsvp } from '../adat/pakai-rsvp';
import { kurangiGerak } from '../popup-jawa/gerak';
import type { DataRsvp } from '../popup-jawa/tipe';
import { bunyiHadir } from './bunyi';
import { kainPanji } from './kain';
import { Kibar } from './kibar';

/* RSVP: panji sutra bernama tamu dikerek ke puncak tiang, dikibarkan mesin yang sama dengan galeri. */

export default function Rsvp({ d }: { d: DataRsvp }) {
  const atas = useRef<HTMLDivElement>(null);
  const kanvas = useRef<HTMLCanvasElement>(null);
  const r = useRsvp(d, () => {
    bunyiHadir();
    atas.current?.scrollIntoView({ behavior: kurangiGerak() ? 'auto' : 'smooth', block: 'center' });
  });
  const hadir = r.hasil === 'hadir';
  const tulisan = hadir ? r.tamu : 'nama Anda';

  useEffect(() => {
    if (!kanvas.current) return;
    const m = new Kibar(kanvas.current, kurangiGerak());
    let hidup = true;
    /* Tunggu hurufnya siap, kalau tidak nama digambar dengan huruf cadangan. */
    const siap = document.fonts?.load("700 90px 'PN Charm'", tulisan) ?? Promise.resolve();
    void siap.catch(() => null).then(() => { if (hidup) m.ganti(kainPanji(tulisan)); });
    return () => { hidup = false; m.lepas(); };
  }, [tulisan]);

  return (
    <>
      <div ref={atas} className={`pn-panji${hadir ? ' pn-naik' : ''}`}>
        <canvas ref={kanvas} role="img" aria-label={hadir ? `Panji bertuliskan ${r.tamu}` : 'Panji belum dikerek'} />
      </div>
      {hadir ? (
        <div className="pn-tiba" role="status">
          <p>Kurru sumange&rsquo;, <b>{r.tamu}</b>. Panji Anda sudah berkibar. Sampai jumpa di hari bahagia.</p>
          <KodeQr url={d.qrUrl} />
        </div>
      ) : null}
      {r.hasil === 'tidak' ? <p className="ad-pengantar">Terima kasih sudah memberi kabar, {r.tamu}. Doa Anda tetap kami nantikan.</p> : null}
      <IsianRsvp d={d} r={r} ajakan="Bila Anda hadir, panji bernama Anda dikerek ke puncak tiang." />
    </>
  );
}
