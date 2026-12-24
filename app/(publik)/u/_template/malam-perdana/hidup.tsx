'use client';
/* eslint-disable @next/next/no-img-element */

import { useRef } from 'react';
import { useGulir } from '../laris/gulir';
import { sembur } from '../laris/sembur';
import Tokoh from '../laris/tokoh';
import KetukTumbuh from '../taman/ketuk';
import { BIJI, JAGUNG, KARAMEL, KUCING, KURSI, PETUGAS, SEMBUR, TIRAI } from './aset';
import { letup, meong, peluit } from './bunyi';

const SEMUA = [...JAGUNG, KARAMEL].map((b) => b.src);
/** Layar yang diketuk meletupkan sebutir popcorn. */
export const Ketuk = () => <KetukTumbuh bunga={SEMUA} daun={BIJI.src} kelopak={JAGUNG[3].src} bunyi={letup} />;
export const Petugas = () => <Tokoh g={PETUGAS} nama="petugas bioskop" kelas="mp-petugas" bunyi={peluit} saat={(el) => sembur(el, SEMBUR, { y: 20, n: 7, jauh: 80 })} />;
export const Kucing = ({ kelas = '' }: { kelas?: string }) => <Tokoh g={KUCING} nama="kucing penonton" kelas={`mp-kucing ${kelas}`} bunyi={meong} saat={(el) => sembur(el, SEMBUR, { y: 45, n: 12, jauh: 110 })} />;

/** Baris kursi terakhir di penutup, dengan kucing yang menonton sampai tamat. */
export const Penonton = () => (
  <div className="mp-penonton">
    {Array.from({ length: 17 }, (_, i) => <img key={i} src={KURSI.src} alt="" width={KURSI.w} height={KURSI.h} loading="lazy" draggable={false} />)}
    <Kucing /><Petugas />
  </div>
);

const rapat = (p: number, el: HTMLElement) => el.style.setProperty('--p', Math.max(0, Math.min(1, (p - 0.18) * 2.4)).toFixed(3));
/** Tirai di kedua sisi penutup yang merapat mengikuti guliran. */
export function TiraiAkhir() {
  const el = useRef<HTMLDivElement>(null);
  useGulir(el, rapat);
  return <div ref={el} className="mp-tirai-akhir" aria-hidden="true">{[0, 1].map((i) => <i key={i} style={{ backgroundImage: `url(${TIRAI.src})` }} />)}</div>;
}
