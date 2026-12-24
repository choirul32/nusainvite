'use client';
/* eslint-disable @next/next/no-img-element */

import { useRef } from 'react';
import { sembur } from '../laris/sembur';
import { getar, kurangiGerak } from '../popup-jawa/gerak';
import KetukTumbuh from '../taman/ketuk';
import { BUNGA, HELAI, LUKISAN, SEMBUR, SOBEK } from './aset';
import type { NamaLukis } from './bidang-lukis';
import { jadi, tik } from './bunyi';

const SEMUA = BUNGA.map((b) => b.src);
/** Tempat kosong yang diketuk menumbuhkan bunga bersudut. */
export const Ketuk = () => <KetukTumbuh bunga={SEMUA} daun={HELAI.src} kelopak={SOBEK[0].src} bunyi={tik} />;

const NAMA: Partial<Record<NamaLukis, string>> = { jendela: 'jendela terbuka', buket: 'buket pengantin', burung: 'sepasang burung', rumah: 'rumah-rumah', gitar: 'gitar', meja: 'meja teh', pintu: 'pintu terbuka', kado: 'kado' };
/** Tempat satu lukisan di halaman. Bidangnya datang lewat arus.tsx; sebelum itu hanya terlihat sketsanya. */
export function Jangkar({ lukis, kelas = '' }: { lukis: NamaLukis; kelas?: string }) {
  const el = useRef<HTMLButtonElement>(null);
  const g = LUKISAN[lukis];
  const ketuk = () => {
    jadi(); getar(10);
    sembur(el.current, SEMBUR, { x: 50, y: 45, n: 18, jauh: 170 });
    if (!kurangiGerak()) el.current?.querySelector('.tk-utuh')?.animate([{ transform: 'none' }, { transform: 'scale(1.05) rotate(-2.4deg)', offset: 0.3 }, { transform: 'scale(.985) rotate(1.4deg)', offset: 0.62 }, { transform: 'none' }], { duration: 760, easing: 'cubic-bezier(.3,.8,.4,1)' });
  };
  return (
    <button ref={el} type="button" className={`tk-jangkar ${kelas}`} data-lukis={lukis} aria-label={`Ketuk lukisan ${NAMA[lukis] ?? 'ini'}`} onClick={ketuk} style={{ aspectRatio: `${g.w} / ${g.h}` }}>
      <img className="tk-sketsa" src={g.src} alt="" width={g.w} height={g.h} loading="lazy" draggable={false} />
      <img className="tk-utuh" src={g.src} alt="" width={g.w} height={g.h} loading="lazy" draggable={false} />
    </button>
  );
}
/** Lukisan penutup yang memenuhi bagiannya. */
export function Senja() {
  const g = LUKISAN.senja;
  return <div className="tk-jangkar tk-senja" data-lukis="senja" aria-hidden="true"><img className="tk-sketsa" src={g.src} alt="" width={g.w} height={g.h} loading="lazy" draggable={false} /><img className="tk-utuh" src={g.src} alt="" width={g.w} height={g.h} loading="lazy" draggable={false} /></div>;
}
