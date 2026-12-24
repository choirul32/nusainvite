'use client';

import { useRef, useState, type CSSProperties } from 'react';
import IsianUcapan, { BacaDoa } from '../adat/isian-ucapan';
import { useUcapan } from '../adat/pakai-ucapan';
import { sembur } from '../laris/sembur';
import { getar, kurangiGerak } from '../popup-jawa/gerak';
import type { DataUcapan } from '../popup-jawa/tipe';
import { SEMBUR } from './aset';
import { denting, lesat, tangkap } from './bunyi';
import { Bintang } from './hiasan';
import { Rubah } from './hidup';

const MUAT = 6;

/** Doa sebagai bintang jatuh. Bisa ditangkap di langit, atau dibuka satu per satu dari daftar di bawahnya. */
export default function Ucapan({ d }: { d: DataUcapan }) {
  const langit = useRef<HTMLDivElement>(null);
  const [halaman, setHalaman] = useState(0);
  const [kena, setKena] = useState<string | null>(null);
  const u = useUcapan(d, 'Terima kasih. Doa Anda sudah menjadi bintang di langit kami.', () => {
    setHalaman(0); lesat(); setTimeout(tangkap, 350);
    langit.current?.scrollIntoView({ behavior: kurangiGerak() ? 'auto' : 'smooth', block: 'start' });
    setTimeout(() => sembur(langit.current, SEMBUR, { x: 50, y: 45, n: 16, jauh: 140 }), 600);
  });
  const banyak = Math.max(1, Math.ceil(u.semua.length / MUAT));
  const h = halaman % banyak;
  const tampil = u.semua.slice(h * MUAT, (h + 1) * MUAT);
  const aktif = u.aktif?.id ?? u.semua[0]?.id;
  const ambil = (id: string, el: HTMLElement) => {
    const a = el.getBoundingClientRect();
    const b = langit.current?.getBoundingClientRect();
    if (b) sembur(langit.current, SEMBUR, { x: ((a.left + a.width / 2 - b.left) / b.width) * 100, y: ((a.top + a.height / 2 - b.top) / b.height) * 100, n: 10, jauh: 90 });
    u.setPilih(id); setKena(id); tangkap(); getar([8, 30, 12]);
    langit.current?.querySelector<HTMLButtonElement>('.rk-rubah')?.click();
    setTimeout(() => setKena(null), 1500);
  };
  return (
    <>
      <div ref={langit} className="rk-jatuh tm-tanpa-ketuk">
        <ul aria-hidden="true">
          {tampil.slice(0, 5).map((x, i) => (
            <li key={`${h}-${x.id}`} className={kena === x.id ? 'rk-kena' : undefined} style={{ '--i': i } as CSSProperties}>
              <button type="button" tabIndex={-1} onClick={(e) => ambil(x.id, e.currentTarget)}><svg viewBox="-12 -12 24 24"><Bintang x={0} y={0} r={11} delapan={i % 2 === 0} /></svg></button>
            </li>
          ))}
        </ul>
        <Rubah />
      </div>
      <div className="rk-lembar rk-surat"><BacaDoa u={u} /></div>
      {tampil.length > 1 ? (
        <ul key={h} className="rk-daftar">
          {tampil.map((x, i) => (
            <li key={x.id}><button type="button" aria-pressed={x.id === aktif} onClick={() => { u.setPilih(x.id); denting(i); getar(6); }}><svg viewBox="-12 -12 24 24" aria-hidden="true"><Bintang x={0} y={0} r={11} delapan={i % 2 === 0} /></svg><span>{x.nama}</span></button></li>
          ))}
        </ul>
      ) : null}
      {banyak > 1 ? <div className="ad-baris rk-tengahkan"><button className="ad-tombol" type="button" onClick={() => { setHalaman((v) => v + 1); lesat(); }}>Bintang berikutnya ({h + 1} dari {banyak})</button></div> : null}
      <div className="rk-lembar"><IsianUcapan u={u} tombol="Terbangkan doa" /></div>
    </>
  );
}
