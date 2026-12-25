'use client';
/* eslint-disable @next/next/no-img-element */

import { useRef, useState, type CSSProperties } from 'react';
import IsianUcapan, { BacaDoa } from '../adat/isian-ucapan';
import { useUcapan } from '../adat/pakai-ucapan';
import { sembur } from '../laris/sembur';
import { getar, kurangiGerak } from '../popup-jawa/gerak';
import type { DataUcapan } from '../popup-jawa/tipe';
import { DAUN, KUNTUM, SEMBUR, TANGKAI, type NamaKuntum, type NamaTangkai } from './aset';
import { denting, kertas, petikan } from './bunyi';
import Kartu from './kartu';

const MUAT = 8;
/** Isi tiap kantong: tangkai di belakang dan satu kuntum di depannya. */
const ISI: [NamaTangkai, NamaKuntum][] = [['delfin', 'pansy'], ['renda', 'kosmos'], ['popi', 'butter'], ['lavender', 'nigella'], ['kosmos', 'bugenvil'], ['gandum', 'popi'], ['pansy', 'delfin'], ['pakis', 'kosmos']];

/** Halaman bersama: tiap doa setangkai bunga yang diselipkan ke kantong kertas bernama pengirimnya. */
export default function Ucapan({ d }: { d: DataUcapan }) {
  const halamanEl = useRef<HTMLDivElement>(null);
  const [halaman, setHalaman] = useState(0);
  const [baru, setBaru] = useState<string | null>(null);
  const u = useUcapan(d, 'Terima kasih. Bunga dari doa Anda sudah terselip di halaman kami.', (id) => {
    setHalaman(0); setBaru(id); kertas(0.5); setTimeout(() => denting(2), 1100); getar([8, 40, 14]);
    halamanEl.current?.scrollIntoView({ behavior: kurangiGerak() ? 'auto' : 'smooth', block: 'center' });
    setTimeout(() => sembur(halamanEl.current, SEMBUR, { x: 25, y: 16, n: 14, jauh: 110 }), 1150);
  });
  const banyak = Math.max(1, Math.ceil(u.semua.length / MUAT));
  const h = halaman % banyak;
  const tampil = u.semua.slice(h * MUAT, (h + 1) * MUAT);
  const ke = Math.max(0, tampil.findIndex((x) => x.id === u.aktif?.id));
  const baca = (id: string, i: number) => { u.setPilih(id); petikan(i); getar(6); };
  const ganti = () => { const x = u.semua[((h + 1) % banyak) * MUAT]; setHalaman(h + 1); kertas(); if (x) baca(x.id, 2); };
  return (
    <>
      <div ref={halamanEl} className="hb-halaman tm-tanpa-ketuk">
        <ul key={h}>
          {tampil.map((x, i) => {
            /* Bunganya mengikuti urutan dari belakang, supaya doa lama tidak berganti bunga saat ada doa baru. */
            const [t, k] = ISI[(u.semua.length - 1 - (h * MUAT + i)) % ISI.length];
            return (
              <li key={x.id} className={x.id === baru ? 'hb-baru' : undefined} style={{ '--i': i } as CSSProperties}>
                <button type="button" aria-pressed={i === ke} aria-label={`Baca doa dari ${x.nama}`} onClick={() => baca(x.id, i)}>
                  <span className="hb-setangkai" aria-hidden="true">
                    <img src={DAUN.src} alt="" width={DAUN.w} height={DAUN.h} loading="lazy" draggable={false} />
                    <img src={TANGKAI[t].src} alt="" width={TANGKAI[t].w} height={TANGKAI[t].h} loading="lazy" draggable={false} />
                    <img src={KUNTUM[k].src} alt="" width={KUNTUM[k].w} height={KUNTUM[k].h} loading="lazy" draggable={false} />
                  </span>
                  <span className="hb-kantong"><b>{x.nama}</b></span>
                </button>
              </li>
            );
          })}
        </ul>
        {tampil.length === 0 ? <p>Halaman ini menunggu bunga pertama.</p> : null}
      </div>
      <Kartu pasang="peniti" kelas="hb-doa"><BacaDoa u={{ ...u, aktif: tampil[ke] ?? null }} /></Kartu>
      {banyak > 1 ? <div className="ad-baris"><button className="ad-tombol hb-terang-tombol" type="button" onClick={ganti}>Halaman berikutnya ({h + 1} dari {banyak})</button></div> : null}
      <Kartu pasang="pita"><IsianUcapan u={u} tombol="Selipkan bunga" /></Kartu>
    </>
  );
}
