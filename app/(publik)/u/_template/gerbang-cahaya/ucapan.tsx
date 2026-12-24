'use client';

import { useRef, useState, type CSSProperties } from 'react';
import IsianUcapan, { BacaDoa } from '../adat/isian-ucapan';
import { useUcapan } from '../adat/pakai-ucapan';
import { getar } from '../popup-jawa/gerak';
import type { DataUcapan } from '../popup-jawa/tipe';
import { suara, ubin } from './bunyi';

const MUAT = 40;
const RONA = 6;
/** Warna tetap untuk tiap doa, dihitung dari id-nya supaya tidak berubah saat ada doa baru. */
const rona = (id: string) => [...id].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7) % RONA;

/** Dinding doa: tiap doa satu ubin bintang. Makin banyak doa, makin penuh dindingnya. */
export default function Ucapan({ d }: { d: DataUcapan }) {
  const dinding = useRef<HTMLUListElement>(null);
  const [halaman, setHalaman] = useState(0);
  const u = useUcapan(d, 'Terima kasih. Doa Anda sudah terpasang di dinding ini.', () => {
    setHalaman(0); suara.mekar(); getar([12, 40, 18]);
    dinding.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  });
  const banyak = Math.max(1, Math.ceil(u.semua.length / MUAT));
  const tampil = u.semua.slice((halaman % banyak) * MUAT, (halaman % banyak) * MUAT + MUAT);
  /* Selalu ada tempat kosong untuk doa berikutnya. */
  const kosong = Math.max(20, Math.ceil((tampil.length + 1) / 5) * 5) - tampil.length;
  const aktif = u.aktif?.id ?? u.semua[0]?.id;
  return (
    <>
      <ul ref={dinding} className="gc-dinding tm-tanpa-ketuk">
        {tampil.map((x, i) => (
          <li key={x.id} className={x.id.startsWith('lokal-') ? 'gc-ubin-baru' : undefined} style={{ '--i': i % 20 } as CSSProperties}>
            <button type="button" className={`gc-ubin gc-rona-${rona(x.id)}`} aria-pressed={x.id === aktif} aria-label={`Baca doa dari ${x.nama}`} onClick={() => { u.setPilih(x.id); ubin(i); getar(8); }}>{x.nama.trim().charAt(0).toUpperCase()}</button>
          </li>
        ))}
        {Array.from({ length: kosong }, (_, i) => <li key={`k${i}`} aria-hidden="true"><i className="gc-ubin" /></li>)}
      </ul>
      <div className="gc-baca"><BacaDoa u={u} /></div>
      {banyak > 1 ? <div className="ad-baris gc-tengahkan"><button className="ad-tombol" type="button" onClick={() => { setHalaman((h) => h + 1); suara.mekar(); }}>Doa lainnya</button></div> : null}
      <div className="gc-kartu"><IsianUcapan u={u} tombol="Pasang doa" /></div>
    </>
  );
}
