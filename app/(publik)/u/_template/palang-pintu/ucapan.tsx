'use client';

import { useRef, useState, type CSSProperties } from 'react';
import HujanBunga, { type KendaliHujan } from '../adat/hujan-bunga';
import IsianUcapan, { BacaDoa } from '../adat/isian-ucapan';
import { useUcapan } from '../adat/pakai-ucapan';
import type { DataUcapan } from '../popup-jawa/tipe';
import { SERPIH } from './aset';
import { bunyiDor } from './bunyi';

/* Tiap ucapan sebuah petasan bernama di satu rentengan. Diketuk, petasannya meletus dan doanya terbaca. */
const MUAT = 8;

export default function Ucapan({ d }: { d: DataUcapan }) {
  const kotak = useRef<HTMLDivElement>(null);
  const serpihan = useRef<KendaliHujan>(null);
  const [halaman, setHalaman] = useState(0);
  const [meletus, setMeletus] = useState<ReadonlySet<string>>(new Set());
  const u = useUcapan(d, 'Terima kasih. Doa Anda kini ada di rentengan ini.', () => { setHalaman(0); bunyiDor(); });
  const banyak = Math.max(1, Math.ceil(u.semua.length / MUAT));
  const tampil = u.semua.slice((halaman % banyak) * MUAT, (halaman % banyak) * MUAT + MUAT);
  const aktif = u.aktif ?? tampil[0];
  const letuskan = (id: string, el: HTMLElement) => {
    u.setPilih(id);
    if (meletus.has(id)) return;
    const [a, b] = [el.getBoundingClientRect(), kotak.current?.getBoundingClientRect()];
    if (b) serpihan.current?.ledak(a.x - b.x + a.width / 2, a.y - b.y + a.height / 2, 20, 300);
    bunyiDor();
    setMeletus((s) => new Set(s).add(id));
  };
  return (
    <>
      <div ref={kotak} className="pp-rentengan">
        <ul>
          {tampil.map((x, i) => (
            <li key={x.id} style={{ '--i': i } as CSSProperties}>
              <button type="button" className={meletus.has(x.id) ? 'pp-hangus' : undefined} aria-pressed={x.id === aktif?.id} aria-label={`Baca doa dari ${x.nama}`} onClick={(e) => letuskan(x.id, e.currentTarget)}><span>{x.nama}</span></button>
            </li>
          ))}
        </ul>
        <HujanBunga ref={serpihan} butir={SERPIH} jumlah={0} turun={[150, 230]} mulai="manual" />
      </div>
      {u.semua.length > 1 ? <p className="pp-petunjuk">Ketuk petasan untuk membaca doanya.</p> : null}
      <div className="pp-balon-doa"><BacaDoa u={u} /></div>
      {banyak > 1 ? <button className="ad-tombol pp-lagi" type="button" onClick={() => setHalaman((h) => h + 1)}>Rentengan berikutnya</button> : null}
      <IsianUcapan u={u} />
    </>
  );
}
