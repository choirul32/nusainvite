/* eslint-disable @next/next/no-img-element */
import { CatatanAcara, TautanAcara, TeksSesi } from '../adat/umum';
import type { DataAcara } from '../popup-jawa/tipe';
import { CORNFLOWER, DAISY, KOSMOS, MATAHARI } from './aset';

/** Tiap sesi sebungkus benih: kertasnya terbuka dan bunganya menyembul. */
export function Acara({ d }: { d: DataAcara }) {
  return (
    <>
      <ul className="lm-bungkus">
        {d.sesi.map((s, i) => (
          <li key={s.id} className="ad-muncul">
            <div className="lm-sembul" aria-hidden="true">{[CORNFLOWER, i % 2 ? KOSMOS : MATAHARI, DAISY].map((g) => <img key={g.src} src={g.src} alt="" loading="lazy" draggable={false} />)}</div>
            <div className="lm-kertas"><TeksSesi s={s} /></div>
          </li>
        ))}
      </ul>
      <TautanAcara d={d} />
      <CatatanAcara d={d} />
    </>
  );
}
