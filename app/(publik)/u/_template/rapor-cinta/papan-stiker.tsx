'use client';

import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from 'react';
import { jepitStiker, type Stiker } from '../../../../../lib/stiker.ts';
import { kurangiGerak } from '../popup-jawa/gerak';
import type { UcapanStiker } from './data';
import GambarStiker from './gambar-stiker';

/* Papan stiker. Stiker tamu lain diketuk untuk membaca ucapannya. Saat `calon` ada, papan masuk mode
   menempel: stiker baru digeser jari (atau tombol panah) dan papan tidak ikut menggulir. */

const TAMPIL = 24;
const GESER: Record<string, [number, number]> = { ArrowLeft: [-4, 0], ArrowRight: [4, 0], ArrowUp: [0, -4], ArrowDown: [0, 4] };

const letak = (s: Stiker) => ({ left: `${s.x}%`, top: `${s.y}%`, '--r': `${((s.x * 7 + s.y * 3) % 25) - 12}deg` }) as CSSProperties;

type Props = { daftar: UcapanStiker[]; calon: Stiker | null; onPindah: (s: Stiker) => void };

export default function PapanStiker({ daftar, calon, onPindah }: Props) {
  const papan = useRef<HTMLDivElement>(null);
  const baru = useRef<HTMLButtonElement>(null);
  const [buka, setBuka] = useState<string | null>(null);
  const [seret, setSeret] = useState(false);
  const menempel = calon !== null;

  useEffect(() => {
    if (!menempel) return;
    papan.current?.scrollIntoView({ behavior: kurangiGerak() ? 'auto' : 'smooth', block: 'center' });
    baru.current?.focus({ preventScroll: true });
  }, [menempel]);

  const pindah = (e: PointerEvent<HTMLDivElement>) => {
    if (!calon) return;
    const r = e.currentTarget.getBoundingClientRect();
    onPindah({ ...calon, x: jepitStiker(((e.clientX - r.left) / r.width) * 100), y: jepitStiker(((e.clientY - r.top) / r.height) * 100) });
  };
  const tombol = (e: KeyboardEvent) => {
    const g = GESER[e.key];
    if (!g || !calon) return;
    e.preventDefault();
    onPindah({ ...calon, x: jepitStiker(calon.x + g[0]), y: jepitStiker(calon.y + g[1]) });
  };

  /* Daftar berurut terbaru dulu; di papan yang terbaru digambar paling atas. */
  const tampil = daftar.slice(0, TAMPIL).reverse();
  const terbuka = menempel ? undefined : tampil.find((u) => u.id === buka);

  return (
    <div
      className={`rc-tempat-stiker${menempel ? ' rc-menempel' : ''}`} ref={papan} role="group" aria-label="Papan stiker ucapan"
      onClick={() => setBuka(null)}
      onPointerDown={(e) => { if (menempel) { e.currentTarget.setPointerCapture(e.pointerId); setSeret(true); pindah(e); } }}
      onPointerMove={(e) => { if (seret) pindah(e); }}
      onPointerUp={() => setSeret(false)} onPointerCancel={() => setSeret(false)}
    >
      {tampil.length === 0 && !menempel ? <p className="rc-kosong">Belum ada stiker. Jadi yang pertama!</p> : null}
      {tampil.map((u) => (
        <button
          key={u.id} type="button" className="rc-stiker" style={letak(u.stiker)} disabled={menempel}
          aria-label={`Stiker dari ${u.nama}`} aria-expanded={u.id === terbuka?.id}
          onClick={(e) => { e.stopPropagation(); setBuka(u.id === buka ? null : u.id); }}
        ><GambarStiker jenis={u.stiker.jenis} /></button>
      ))}
      {calon ? (
        <button
          type="button" ref={baru} className={`rc-stiker rc-baru${seret ? ' rc-seret' : ''}`} style={letak(calon)}
          aria-label="Stiker Anda, geser dengan tombol panah" onKeyDown={tombol}
        ><GambarStiker jenis={calon.jenis} /></button>
      ) : null}
      {terbuka ? (
        <div className={`rc-gelembung${terbuka.stiker.y < 50 ? ' rc-bawah' : ''}`} role="status"><b>{terbuka.nama}</b><p>{terbuka.pesan}</p></div>
      ) : null}
    </div>
  );
}
