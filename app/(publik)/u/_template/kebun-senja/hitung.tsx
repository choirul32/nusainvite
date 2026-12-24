'use client';
/* eslint-disable @next/next/no-img-element */

import { dua, sudahTiba, useHitung } from '../adat/pakai-hitung';
import { PETI } from './aset';
import Limun from './limun';

const Peti = ({ angka, nama, kelas = '' }: { angka: string; nama: string; kelas?: string }) => (
  <li className={kelas}><img src={PETI.src} alt="" width={PETI.w} height={PETI.h} loading="lazy" draggable={false} /><div><b key={angka}>{angka}</b><span>{nama}</span></div></li>
);

/** Hitung mundur dicap di peti buah yang bertumpuk; sambil menunggu, tamu menuang limun. */
export default function Hitung({ target, label }: { target: string; label: string }) {
  const sisa = useHitung(target);
  if (sudahTiba(sisa)) return <><h2 className="ad-judul">Hari bahagia sudah tiba</h2><Limun /></>;
  const t = (x?: number) => (sisa && x !== undefined ? dua(x) : '--');
  return (
    <>
      <h2 className="ad-judul ad-m">Menuju {label}</h2>
      <div role="timer" aria-live="off" aria-label={sisa ? `${sisa.hari} hari ${sisa.jam} jam ${sisa.menit} menit lagi` : 'Menghitung waktu'}><ul className="kb-peti">
        <Peti kelas="kb-peti-hari" angka={sisa ? String(sisa.hari) : '--'} nama="hari lagi" />
        <Peti angka={t(sisa?.jam)} nama="jam" /><Peti angka={t(sisa?.menit)} nama="menit" /><Peti angka={t(sisa?.detik)} nama="detik" />
      </ul></div>
      <Limun />
    </>
  );
}
