'use client';
/* eslint-disable @next/next/no-img-element */

import { useRef, useState, type CSSProperties } from 'react';
import IsianUcapan, { BacaDoa } from '../adat/isian-ucapan';
import { useUcapan } from '../adat/pakai-ucapan';
import { sembur } from '../laris/sembur';
import { getar, kurangiGerak } from '../popup-jawa/gerak';
import type { DataUcapan } from '../popup-jawa/tipe';
import { SEMBUR, TANAMAN } from './aset';
import { denting, hentak, petik } from './bunyi';
import Hewan from './hewan';

/** Letak bunga di padang (pecahan lebar dan tinggi kaki tanamannya), dari baris belakang ke depan. */
const TEMPAT: [number, number][] = [[0.18, 0.31], [0.51, 0.27], [0.83, 0.33], [0.2, 0.62], [0.53, 0.58], [0.82, 0.64], [0.18, 0.93], [0.5, 0.89], [0.81, 0.94]];
const MUAT = TEMPAT.length;

/** Padang bersama: tiap doa menenun satu bunga baru, dan semua bunga di satu halaman berbeda. */
export default function Ucapan({ d }: { d: DataUcapan }) {
  const padang = useRef<HTMLDivElement>(null);
  const [halaman, setHalaman] = useState(0);
  const u = useUcapan(d, 'Terima kasih. Doa Anda sudah menjadi bunga di permadani kami.', () => {
    setHalaman(0); hentak(1); setTimeout(() => denting(2), 500); getar([8, 40, 14]);
    padang.current?.scrollIntoView({ behavior: kurangiGerak() ? 'auto' : 'smooth', block: 'center' });
    setTimeout(() => sembur(padang.current, SEMBUR, { x: TEMPAT[0][0] * 100, y: 22, n: 14, jauh: 110 }), 620);
  });
  const banyak = Math.max(1, Math.ceil(u.semua.length / MUAT));
  const h = halaman % banyak;
  const tampil = u.semua.slice(h * MUAT, (h + 1) * MUAT);
  const ke = Math.max(0, tampil.findIndex((x) => x.id === u.aktif?.id));
  const baca = (id: string, i: number) => { u.setPilih(id); petik(i); getar(6); };
  const ganti = () => { const x = u.semua[((h + 1) % banyak) * MUAT]; setHalaman(h + 1); if (x) baca(x.id, 2); };
  /* Bunga mengikuti urutan dari doa tertua, supaya bunga seseorang tidak berganti saat doa baru masuk. */
  const jenis = (i: number) => TANAMAN[((u.semua.length - 1 - h * MUAT - i) * 5) % TANAMAN.length];
  return (
    <>
      <div ref={padang} className="pb-padang pb-b-merah tm-tanpa-ketuk">
        <ul>
          {tampil.map((x, i) => { const t = jenis(i); return (
            <li key={x.id} style={{ '--x': TEMPAT[i][0], '--y': TEMPAT[i][1], '--i': i } as CSSProperties}>
              <button type="button" aria-pressed={i === ke} aria-label={`Baca doa dari ${x.nama}`} onClick={() => baca(x.id, i)}><img src={t.src} alt="" width={t.w} height={t.h} loading="lazy" draggable={false} /><span>{x.nama}</span></button>
            </li>
          ); })}
        </ul>
        <Hewan siapa="rubah" kelas="pb-duduk" />
      </div>
      <div className="pb-panel pb-doa"><div className="pb-wol pb-b-lumut"><BacaDoa u={{ ...u, aktif: tampil[ke] ?? null }} /></div></div>
      {banyak > 1 ? <div className="ad-baris"><button className="ad-tombol pb-terang" type="button" onClick={ganti}>Doa berikutnya ({h + 1} dari {banyak})</button></div> : null}
      <div className="pb-panel"><div className="pb-wol pb-b-malam"><IsianUcapan u={u} tombol="Tenun satu bunga" /></div></div>
    </>
  );
}
