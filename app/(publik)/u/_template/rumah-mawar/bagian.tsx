import Rumpun, { type Helai } from '../adat/rumpun';
import { CatatanAcara, TautanAcara, TeksSesi } from '../adat/umum';
import type { DataAcara } from '../popup-jawa/tipe';
import { APRIKOT, DAUN, KUNCUP, MAWAR, PEONI, TUA } from './aset';

const P = '50% 50%';
const PUCUK: Helai[] = [
  { g: DAUN, x: 22, y: 16, t: 24, r: -60, poros: P }, { g: DAUN, x: 78, y: 16, t: 24, r: 60, poros: P }, { g: DAUN, x: 36, y: 6, t: 24, r: -28, poros: P }, { g: DAUN, x: 64, y: 6, t: 24, r: 28, poros: P },
  { g: APRIKOT, x: 26, y: 13, t: 18, poros: P }, { g: TUA, x: 74, y: 13, t: 18, poros: P }, { g: PEONI, x: 38, y: 6, t: 21, poros: P }, { g: MAWAR, x: 62, y: 6, t: 21, poros: P }, { g: KUNCUP, x: 50, y: 0, t: 17, poros: P },
];

/** Tiap sesi sebuah jendela lengkung rumah kaca bermahkota mawar. */
export function Acara({ d }: { d: DataAcara }) {
  return (
    <>
      <ul className="rm-lengkung">
        {d.sesi.map((s) => <li key={s.id} className="ad-muncul"><i aria-hidden="true" /><TeksSesi s={s} /><Rumpun helai={PUCUK} kelas="rm-pucuk" jeda={70} mulai={350} /></li>)}
      </ul>
      <TautanAcara d={d} />
      <CatatanAcara d={d} />
    </>
  );
}
