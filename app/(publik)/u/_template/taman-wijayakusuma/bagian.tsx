import Rumpun, { type Helai } from '../adat/rumpun';
import { CatatanAcara, TautanAcara, TeksSesi } from '../adat/umum';
import type { DataAcara } from '../popup-jawa/tipe';
import { HORTENSIA, MAWAR, MELATI, REMBULAN, WIJAYA, WISTERIA } from './aset';

const P = '50% 50%';
const KAKI: Helai[] = [
  { g: WISTERIA, x: 6, y: 92, t: 20, r: -40, poros: P }, { g: WISTERIA, x: 94, y: 92, t: 20, r: 40, poros: P }, { g: HORTENSIA, x: 16, y: 104, t: 25, poros: P }, { g: MAWAR, x: 84, y: 104, t: 25, poros: P },
  { g: REMBULAN, x: 34, y: 108, t: 22, r: 12, poros: P }, { g: MELATI, x: 68, y: 106, t: 17, r: -10, poros: P }, { g: WIJAYA, x: 51, y: 114, t: 30, poros: P },
];

/** Tiap sesi jendela malam: bulan terbit di baliknya dan bunga bermekaran di ambangnya. */
export function Acara({ d }: { d: DataAcara }) {
  return (
    <>
      <ul className="tw-jendela">
        {d.sesi.map((s) => <li key={s.id} className="ad-muncul"><i aria-hidden="true" /><TeksSesi s={s} /><Rumpun helai={KAKI} kelas="tw-ambang" jeda={90} mulai={500} /></li>)}
      </ul>
      <TautanAcara d={d} />
      <CatatanAcara d={d} />
    </>
  );
}
