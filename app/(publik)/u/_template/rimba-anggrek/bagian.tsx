import Rumpun, { type Helai } from '../adat/rumpun';
import { CatatanAcara, TautanAcara, TeksSesi } from '../adat/umum';
import type { DataAcara } from '../popup-jawa/tipe';
import { ANGGREK, CATTLEYA, CYMBIDIUM, DAUN, KUNCUP, PUTIH, VANDA } from './aset';

const P = '50% 50%';
const UNTAI = (a: typeof ANGGREK, b: typeof ANGGREK): Helai[] => [
  { g: DAUN, x: 14, y: 44, t: 46, r: -40, poros: P }, { g: DAUN, x: 88, y: 60, t: 44, r: 56, poros: P },
  { g: KUNCUP, x: 96, y: 96, t: 20, r: 30, poros: P }, { g: b, x: 78, y: 82, t: 32, r: 16, poros: P }, { g: a, x: 26, y: 42, t: 40, r: -14, poros: P }, { g: b, x: 56, y: 62, t: 44, r: 6, poros: P }, { g: a, x: 38, y: 92, t: 30, r: -20, poros: P },
];

/** Tiap sesi sehelai daun raksasa; untaian anggrek menggantung di ujungnya. */
export function Acara({ d }: { d: DataAcara }) {
  return (
    <>
      <ul className="ra-helai">
        {d.sesi.map((s, i) => <li key={s.id} className="ad-muncul"><TeksSesi s={s} /><Rumpun helai={i % 2 ? UNTAI(VANDA, CYMBIDIUM) : UNTAI(PUTIH, i % 3 ? CATTLEYA : ANGGREK)} kelas="ra-untai" jeda={90} mulai={450} /></li>)}
      </ul>
      <TautanAcara d={d} />
      <CatatanAcara d={d} />
    </>
  );
}
