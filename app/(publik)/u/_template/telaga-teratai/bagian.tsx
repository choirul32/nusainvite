/* eslint-disable @next/next/no-img-element */
import Rumpun, { type Helai } from '../adat/rumpun';
import { CatatanAcara, TautanAcara, TeksSesi } from '../adat/umum';
import type { DataAcara } from '../popup-jawa/tipe';
import { IRIS, JEMBATAN, KUNCUP, LILI, PUTIH, TERATAI } from './aset';

const KIRI: Helai[] = [{ g: KUNCUP, x: 26, y: 58, t: 46, r: -16 }, { g: TERATAI, x: 50, y: 92, t: 62, r: -6 }, { g: LILI, x: 84, y: 102, t: 32, poros: '50% 50%' }];
const KANAN: Helai[] = [{ g: IRIS, x: 74, y: 60, t: 50, r: 14 }, { g: PUTIH, x: 50, y: 92, t: 58, r: 8 }, { g: LILI, x: 16, y: 102, t: 30, poros: '50% 50%' }];

/** Tiap sesi sehelai daun teratai besar; bunganya bertumpu di tepi. */
export function Acara({ d }: { d: DataAcara }) {
  return (
    <>
      <ul className="tt-daun">
        {d.sesi.map((s, i) => <li key={s.id} className="ad-muncul"><TeksSesi s={s} /><Rumpun helai={i % 2 ? KANAN : KIRI} kelas="tt-tepi" jeda={140} mulai={400} /></li>)}
      </ul>
      <TautanAcara d={d} />
      <CatatanAcara d={d} />
    </>
  );
}

export const Jembatan = () => <i className="tm-lapis tt-jembatan" aria-hidden="true"><img src={JEMBATAN.src} alt="" width={JEMBATAN.w} height={JEMBATAN.h} draggable={false} /></i>;
