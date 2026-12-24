'use client';
/* eslint-disable @next/next/no-img-element */

import { useRef, useState, type CSSProperties } from 'react';
import IsianUcapan, { BacaDoa } from '../adat/isian-ucapan';
import { useUcapan } from '../adat/pakai-ucapan';
import { sembur } from '../laris/sembur';
import { getar, kurangiGerak } from '../popup-jawa/gerak';
import type { DataUcapan } from '../popup-jawa/tipe';
import { POHON, SEMBUR } from './aset';
import { genjreng, goyang, suara } from './bunyi';

/** Titik gantung di dahan (persen gambar pohon). Doa terbaru di tempat paling mudah dilihat. */
const DAHAN = [[50, 40], [17, 47], [83, 52], [30, 64], [71, 67], [31, 24], [69, 27]];

/** Doa ditulis di label goni yang digantung di pohon kebun. Label diketuk, doanya terbaca di bawah. */
export default function Ucapan({ d }: { d: DataUcapan }) {
  const pohon = useRef<HTMLDivElement>(null);
  const [halaman, setHalaman] = useState(0);
  const u = useUcapan(d, 'Terima kasih. Doa Anda sudah tergantung di pohon kami.', () => {
    setHalaman(0); genjreng(4);
    pohon.current?.scrollIntoView({ behavior: kurangiGerak() ? 'auto' : 'smooth', block: 'start' });
    setTimeout(() => sembur(pohon.current, SEMBUR, { x: DAHAN[0][0], y: DAHAN[0][1], n: 12, jauh: 110 }), 650);
  });
  const banyak = Math.max(1, Math.ceil(u.semua.length / DAHAN.length));
  const h = halaman % banyak;
  const tampil = u.semua.slice(h * DAHAN.length, (h + 1) * DAHAN.length);
  return (
    <>
      <div ref={pohon} className="kb-pohon tm-tanpa-ketuk">
        <img src={POHON.src} alt="" width={POHON.w} height={POHON.h} loading="lazy" draggable={false} />
        <ul key={h}>
          {tampil.map((x, i) => (
            <li key={x.id} style={{ left: `${DAHAN[i][0]}%`, top: `${DAHAN[i][1]}%`, '--i': i } as CSSProperties} className={x.id.startsWith('lokal') ? 'kb-label-baru' : undefined}>
              <button type="button" aria-pressed={x.id === u.aktif?.id} aria-label={`Baca doa dari ${x.nama}`} onClick={() => { u.setPilih(x.id); goyang(); suara.langkah(i + 3); getar(6); }}><span>{x.nama}</span></button>
            </li>
          ))}
        </ul>
      </div>
      <div className="kb-kertas kb-surat"><BacaDoa u={u} /></div>
      {banyak > 1 ? <div className="ad-baris kb-tengahkan"><button className="ad-tombol" type="button" onClick={() => { setHalaman((v) => v + 1); goyang(); }}>Doa berikutnya ({h + 1} dari {banyak})</button></div> : null}
      <div className="kb-kertas"><IsianUcapan u={u} tombol="Gantungkan doa" /></div>
    </>
  );
}
