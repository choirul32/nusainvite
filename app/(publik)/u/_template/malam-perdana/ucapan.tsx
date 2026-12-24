'use client';

import { useRef, useState, type CSSProperties } from 'react';
import IsianUcapan, { BacaDoa } from '../adat/isian-ucapan';
import { useUcapan } from '../adat/pakai-ucapan';
import { sembur } from '../laris/sembur';
import { getar, kurangiGerak } from '../popup-jawa/gerak';
import type { DataUcapan } from '../popup-jawa/tipe';
import { SEMBUR } from './aset';
import { fanfar, kertas } from './bunyi';
import { Bidang } from './hiasan';

const MUAT = 6;
const ringkas = (t: string) => (t.length > 52 ? `${t.slice(0, 50).replace(/\s+\S*$/, '')}…` : t);

/** Doa tamu dimuat seperti kutipan di poster film; guntingannya ditempel di dinding dan bisa dibuka. */
export default function Ucapan({ d }: { d: DataUcapan }) {
  const dinding = useRef<HTMLDivElement>(null);
  const [halaman, setHalaman] = useState(0);
  const u = useUcapan(d, 'Terima kasih. Doa Anda sudah tertempel di dinding kami.', () => {
    setHalaman(0); fanfar();
    dinding.current?.scrollIntoView({ behavior: kurangiGerak() ? 'auto' : 'smooth', block: 'start' });
    setTimeout(() => sembur(dinding.current, SEMBUR, { x: 50, y: 30, n: 14, jauh: 130 }), 500);
  });
  const banyak = Math.max(1, Math.ceil(u.semua.length / MUAT));
  const h = halaman % banyak;
  const tampil = u.semua.slice(h * MUAT, (h + 1) * MUAT);
  const aktif = u.aktif?.id ?? u.semua[0]?.id;
  return (
    <>
      <div ref={dinding} className="mp-ulasan"><Bidang ragam="berkas" benih={1} /><div><BacaDoa u={u} /></div></div>
      {tampil.length > 0 ? (
        <ul key={h} className="mp-guntingan tm-tanpa-ketuk">
          {tampil.map((x, i) => (
            <li key={x.id} style={{ '--i': i } as CSSProperties} className={x.id.startsWith('lokal') ? 'mp-tempel' : undefined}>
              <button type="button" aria-pressed={x.id === aktif} onClick={() => { u.setPilih(x.id); kertas(); getar(6); }}><span>{ringkas(x.pesan)}</span><b>{x.nama}</b></button>
            </li>
          ))}
        </ul>
      ) : null}
      {banyak > 1 ? <div className="ad-baris mp-tengahkan"><button className="ad-tombol" type="button" onClick={() => { setHalaman((v) => v + 1); kertas(); }}>Doa berikutnya ({h + 1} dari {banyak})</button></div> : null}
      <div className="mp-lembar-isi"><IsianUcapan u={u} tombol="Tempelkan doa" /></div>
    </>
  );
}
