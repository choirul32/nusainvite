'use client';

import { useEffect, useRef } from 'react';
import IsianRsvp, { KodeQr } from '../adat/isian-rsvp';
import { useRsvp } from '../adat/pakai-rsvp';
import { kurangiGerak } from '../popup-jawa/gerak';
import type { DataRsvp } from '../popup-jawa/tipe';
import { barisNama } from '../taman/baris-nama';
import { suara } from './bunyi';
import { Kunang } from './kunang';
import Mekar from './mekar';

/** RSVP: kunang-kunang berkumpul dan menuliskan nama tamu dengan cahaya. */
export default function Rsvp({ d }: { d: DataRsvp }) {
  const atas = useRef<HTMLDivElement>(null);
  const kanvas = useRef<HTMLCanvasElement>(null);
  const r = useRsvp(d, () => {
    suara.mekar(); setTimeout(suara.mekar, 1100);
    atas.current?.scrollIntoView({ behavior: kurangiGerak() ? 'auto' : 'smooth', block: 'center' });
  });
  const hadir = r.hasil === 'hadir';
  const tamu = r.tamu;
  useEffect(() => {
    if (!kanvas.current || kurangiGerak()) return;
    const m = new Kunang(kanvas.current, { n: 46, atas: 0.06, bawah: 0.9 });
    let hidup = true;
    if (hadir) void (document.fonts?.load("700 60px 'TW Unicase'", tamu) ?? Promise.resolve()).catch(() => null).then(() => { if (hidup) m.tulis(barisNama(tamu, 13), "'TW Unicase', Georgia, serif"); });
    return () => { hidup = false; m.lepas(); };
  }, [hadir, tamu]);
  return (
    <>
      <div ref={atas} className={`tw-langit${hadir ? ' tw-tertulis' : ''}`}>
        <canvas ref={kanvas} role="img" aria-label={hadir ? `Nama ${tamu} ditulis kunang-kunang` : 'Kunang-kunang beterbangan'} />
        <p className="tw-nama-diam">{hadir ? tamu : ''}</p>
        <div className="tw-kebun-kecil"><Mekar /><Mekar /><Mekar /></div>
      </div>
      {hadir ? <div className="tm-tiba" role="status"><p>Terima kasih, <b>{tamu}</b>. Kunang-kunang sudah menuliskan nama Anda. Sampai jumpa di hari bahagia.</p><KodeQr url={d.qrUrl} /></div> : null}
      {r.hasil === 'tidak' ? <p className="ad-pengantar">Terima kasih sudah memberi kabar, {tamu}. Doa Anda tetap kami nantikan.</p> : null}
      <IsianRsvp d={d} r={r} ajakan="Bila Anda hadir, kunang-kunang menuliskan nama Anda di langit taman ini." />
    </>
  );
}
