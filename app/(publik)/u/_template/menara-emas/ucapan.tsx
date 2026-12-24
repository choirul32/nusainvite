'use client';
/* eslint-disable @next/next/no-img-element */

import { useRef, useState } from 'react';
import IsianUcapan, { BacaDoa } from '../adat/isian-ucapan';
import { useUcapan } from '../adat/pakai-ucapan';
import { getar, kurangiGerak } from '../popup-jawa/gerak';
import type { DataUcapan } from '../popup-jawa/tipe';
import { KOTAK } from './aset';
import { denting, klik, tak } from './bunyi';
import { Lantai, Papan } from './lantai';

const MUAT = 6;

/** Kotak surat hotel: tiap doa satu kotak bernama. Kotaknya dibuka, suratnya terbaca di bawah. */
export default function Ucapan({ d }: { d: DataUcapan }) {
  const dinding = useRef<HTMLUListElement>(null);
  const [halaman, setHalaman] = useState(0);
  const [baru, setBaru] = useState('');
  const u = useUcapan(d, 'Terima kasih. Surat Anda sudah masuk ke kotaknya.', (id) => {
    setHalaman(0); setBaru(id); klik(); setTimeout(() => denting(), 500); getar([8, 40, 14]);
    dinding.current?.scrollIntoView({ behavior: kurangiGerak() ? 'auto' : 'smooth', block: 'center' });
  });
  const banyak = Math.max(1, Math.ceil(u.semua.length / MUAT));
  const h = halaman % banyak;
  const tampil = u.semua.slice(h * MUAT, (h + 1) * MUAT);
  const aktif = tampil.find((x) => x.id === u.aktif?.id) ?? tampil[0] ?? null;
  const baca = (id: string, i: number) => { u.setPilih(id); klik(); tak(i); getar(6); };
  const ganti = () => { const x = u.semua[((h + 1) % banyak) * MUAT]; setHalaman(h + 1); if (x) baca(x.id, 2); };
  return (
    <>
      <Lantai pintu="surat">
        <ul ref={dinding} className="me-kotak-surat tm-tanpa-ketuk">
          {Array.from({ length: MUAT }, (_, i) => {
            const x = tampil[i];
            const muka = <span className="me-muka"><img src={KOTAK.src} alt="" width={KOTAK.w} height={KOTAK.h} loading="lazy" draggable={false} /><b><span>{x?.nama ?? ''}</span></b></span>;
            return <li key={x?.id ?? i} className={x && x.id === baru ? 'me-masuk' : undefined}>{x ? <button type="button" aria-pressed={x.id === aktif?.id} aria-label={`Baca doa dari ${x.nama}`} onClick={() => baca(x.id, i)}><i aria-hidden="true" />{muka}</button> : <div aria-hidden="true">{muka}</div>}</li>;
          })}
        </ul>
      </Lantai>
      <Papan kelas="me-sambung me-surat"><BacaDoa u={{ ...u, aktif }} /></Papan>
      {banyak > 1 ? <div className="ad-baris me-tengahkan"><button className="ad-tombol" type="button" onClick={ganti}>Kotak berikutnya ({h + 1} dari {banyak})</button></div> : null}
      <Papan kelas="me-sambung"><IsianUcapan u={u} tombol="Masukkan ke kotak surat" /></Papan>
    </>
  );
}
