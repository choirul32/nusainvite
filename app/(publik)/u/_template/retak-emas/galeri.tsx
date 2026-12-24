'use client';
/* eslint-disable @next/next/no-img-element */

import { useCallback, useRef, useState } from 'react';
import GaleriBesar from '../adat/galeri-besar';
import type { FotoGaleri } from '../popup-jawa/tipe';
import { tak } from './bunyi';
import { useCetak, type Cetakan } from './cetak';
import { jejak, lukisCelah, lukisKeping, lukisTebal } from './glasir';
import { kotakPatah } from './panel';
import { acak, pecahkan, type Pecahan } from './retak';

const MUAT = 4;
const TINGGI = [0, 1.18, 1.36, 1.5, 1.52];
/** Seberapa baik tiap keping memuat foto: keping lancip atau gepeng bernilai kecil. */
const nilai = (p: Pecahan) => Math.min(...p.keping.map((k) => { const x = k.p.map((t) => t[0]); const y = k.p.map((t) => t[1]); const [w, h] = [Math.max(...x) - Math.min(...x), Math.max(...y) - Math.min(...y)]; return (k.luas / (w * h)) * Math.min(1, (w / h) * 1.25, h / w); }));

/** Satu bidang pecah: tiap kepingnya sebuah foto. Kanvas di atasnya hanya melukis bibir, kilap, dan emas. */
function Bidang({ foto, dari, onBuka }: { foto: FotoGaleri[]; dari: number; onBuka: (i: number) => void }) {
  const el = useRef<HTMLDivElement>(null);
  const n = foto.length;
  const siapkan = useCallback(async (l: number, t: number): Promise<Cetakan> => {
    const awal = kotakPatah(l, t, 10, 16, acak(dari + 2), 9);
    const coba = (benih: number) => pecahkan({ w: l, h: t, n, benih, awal, goyang: 0.8 });
    let p = coba(1);
    for (let b = 2; b < 24; b++) { const q = coba(b); if (nilai(q) > nilai(p)) p = q; }
    const luar = pecahkan({ w: l, h: t, n: 0, benih: 1, awal, goyang: 0.8 }).keping[0];
    const urut = [...p.keping].sort((a, b) => a.y - b.y || a.x - b.x);
    el.current?.querySelectorAll('button').forEach((b, i) => {
      const k = urut[i];
      if (!k) return;
      const x = k.p.map((q) => q[0]); const y = k.p.map((q) => q[1]);
      const [x0, y0] = [Math.min(...x), Math.min(...y)];
      b.style.cssText = `position:absolute;left:${x0}px;top:${y0}px;width:${Math.max(...x) - x0}px;height:${Math.max(...y) - y0}px;clip-path:polygon(${k.p.map(([a, c]) => `${(a - x0).toFixed(1)}px ${(c - y0).toFixed(1)}px`).join()})`;
    });
    return {
      jalur: p.jalur, total: p.total, emas: { lebar: 7.5, w: l, h: t },
      dasar: (c) => {
        c.save(); c.shadowColor = 'rgba(12,20,50,.5)'; c.shadowBlur = 20; c.shadowOffsetY = 15; jejak(c, luar.p); c.fillStyle = '#8f8676'; c.fill(); c.restore();
        lukisTebal(c, luar, 8);
        c.save(); c.globalCompositeOperation = 'destination-out'; jejak(c, luar.p); c.fill(); c.restore();
        p.keping.forEach((k, i) => lukisKeping(c, k, { isi: 'bening', motif: {}, i: i + dari }));
        lukisCelah(c, p.jalur);
      },
    };
  }, [n, dari]);
  useCetak(el, siapkan);
  return (
    <div ref={el} className="re-mozaik" style={{ aspectRatio: `1 / ${TINGGI[n]}` }}>
      {foto.map((f, i) => <button key={i} type="button" aria-label={`Perbesar: ${f.alt}`} onClick={() => { tak(i); onBuka(dari + i); }}><img src={f.src} alt="" loading="lazy" draggable={false} /></button>)}
    </div>
  );
}

export default function Galeri({ foto }: { foto: FotoGaleri[] }) {
  const [besar, setBesar] = useState<number | null>(null);
  /* Dibagi rata supaya tidak ada bidang yang hanya berisi satu foto. */
  const b = Math.ceil(foto.length / MUAT);
  const kelompok = Array.from({ length: b }, (_, i) => [Math.floor((i * foto.length) / b), Math.floor(((i + 1) * foto.length) / b)]);
  return (
    <>
      <div className="re-galeri">{kelompok.map(([x, y]) => <Bidang key={x} foto={foto.slice(x, y)} dari={x} onBuka={setBesar} />)}</div>
      <p className="re-ket">Ketuk sekeping untuk melihat fotonya utuh.</p>
      <GaleriBesar foto={foto} ke={besar} onKe={setBesar} />
    </>
  );
}
