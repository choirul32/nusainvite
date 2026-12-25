'use client';

import { useRef, useState, type CSSProperties } from 'react';
import IsianUcapan, { BacaDoa } from '../adat/isian-ucapan';
import { useUcapan } from '../adat/pakai-ucapan';
import { sembur } from '../laris/sembur';
import { getar, kurangiGerak } from '../popup-jawa/gerak';
import type { DataUcapan } from '../popup-jawa/tipe';
import { CONTOH, SEMBUR } from './aset';
import { cap, denting, petikan } from './bunyi';

const MUAT = 6;
const MIRING = [-3, 2.4, 1.6, -2.2, 3, -1.4];

/** Papan contoh: tiap doa sepotong kertas dinding bernama. Yang sedang dibaca terangkat dari papannya. */
export default function Ucapan({ d }: { d: DataUcapan }) {
  const papan = useRef<HTMLUListElement>(null);
  const [halaman, setHalaman] = useState(0);
  const u = useUcapan(d, 'Terima kasih. Doa Anda sudah kami tempel di papan ini.', () => {
    setHalaman(0); cap(1); setTimeout(() => denting(2), 420); getar([8, 40, 14]);
    papan.current?.scrollIntoView({ behavior: kurangiGerak() ? 'auto' : 'smooth', block: 'center' });
    setTimeout(() => sembur(papan.current, SEMBUR, { x: 24, y: 18, n: 14, jauh: 120 }), 300);
  });
  const banyak = Math.max(1, Math.ceil(u.semua.length / MUAT));
  const h = halaman % banyak;
  const tampil = u.semua.slice(h * MUAT, (h + 1) * MUAT);
  const ke = Math.max(0, tampil.findIndex((x) => x.id === u.aktif?.id));
  const baca = (id: string, i: number) => { u.setPilih(id); petikan(i); getar(6); };
  const ganti = () => { const x = u.semua[((h + 1) % banyak) * MUAT]; setHalaman(h + 1); if (x) baca(x.id, 2); };
  return (
    <>
      {tampil.length ? (
        <ul ref={papan} className="db-papan-doa tm-tanpa-ketuk">
          {tampil.map((x, i) => (
            <li key={x.id} style={{ '--motif': `var(--d-${CONTOH[(u.semua.length - (h * MUAT + i)) % CONTOH.length]})`, '--miring': `${MIRING[i]}deg`, '--geser': `${-37 * i}px` } as CSSProperties}>
              <button type="button" aria-pressed={i === ke} aria-label={`Baca doa dari ${x.nama}`} onClick={() => baca(x.id, i)}><i aria-hidden="true" /><span>{x.nama}</span></button>
            </li>
          ))}
        </ul>
      ) : null}
      <div className="db-contoh db-merah db-doa"><BacaDoa u={{ ...u, aktif: tampil[ke] ?? null }} /></div>
      {banyak > 1 ? <div className="db-baris"><button className="ad-tombol db-gelap" type="button" onClick={ganti}>Potongan berikutnya ({h + 1} dari {banyak})</button></div> : null}
      <div className="db-contoh db-nila"><IsianUcapan u={u} tombol="Tempel doa" /></div>
    </>
  );
}
