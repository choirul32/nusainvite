'use client';

import { useRef, useState } from 'react';
import { kurangiGerak } from '../popup-jawa/gerak';
import type { BabKisah, InfoStage } from './data';
import { Ikon, Stage } from './umum';

/* Stage Kisah: bab yang digeser (scroll-snap), tombol, atau panah keyboard. */

export default function Kisah({ info, bab }: { info: InfoStage; bab: BabKisah[] }) {
  const geser = useRef<HTMLDivElement>(null);
  const [aktif, setAktif] = useState(0);

  const saatGulir = () => {
    const g = geser.current;
    if (!g) return;
    const tengah = g.scrollLeft + g.clientWidth / 2;
    const jarak = [...g.children].map((c) => Math.abs((c as HTMLElement).offsetLeft + (c as HTMLElement).offsetWidth / 2 - tengah));
    setAktif(jarak.indexOf(Math.min(...jarak)));
  };
  const ke = (i: number) => {
    const g = geser.current;
    const b = g?.children[Math.max(0, Math.min(bab.length - 1, i))] as HTMLElement | undefined;
    if (g && b) g.scrollTo({ left: b.offsetLeft - (g.clientWidth - b.offsetWidth) / 2, behavior: kurangiGerak() ? 'auto' : 'smooth' });
  };

  return (
    <Stage info={info} kicker="Quest Log" judul="Catatan Perjalanan" lencana={`${bab.length} Bab`}>
      <p className="pt-pengantar">{bab.length > 1 ? 'Geser untuk membuka tiap bab petualangan kami.' : 'Sepenggal catatan petualangan kami.'}</p>
      <div
        className="pt-geser" ref={geser} tabIndex={0} role="group" aria-label="Bab kisah, geser ke samping" onScroll={saatGulir}
        onKeyDown={(e) => {
          if (e.key === 'ArrowRight') { e.preventDefault(); ke(aktif + 1); }
          if (e.key === 'ArrowLeft') { e.preventDefault(); ke(aktif - 1); }
        }}
      >
        {bab.map((b) => (
          <article className="pt-bab" key={b.nomor}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={b.gambar} alt="" width={960} height={600} loading="lazy" />
            <div className="pt-bab-isi">
              <p className="pt-bab-no">{b.nomor}</p>
              {b.judul ? <h3>{b.judul}</h3> : null}
              {b.teks ? <p>{b.teks}</p> : null}
            </div>
          </article>
        ))}
      </div>
      {bab.length > 1 ? (
        <div className="pt-kendali">
          <button type="button" aria-label="Bab sebelumnya" disabled={aktif === 0} onClick={() => ke(aktif - 1)}><Ikon id="kiri" /></button>
          <span aria-live="polite">Bab {aktif + 1} / {bab.length}</span>
          <button type="button" aria-label="Bab berikutnya" disabled={aktif === bab.length - 1} onClick={() => ke(aktif + 1)}><Ikon id="kanan" /></button>
        </div>
      ) : null}
    </Stage>
  );
}
