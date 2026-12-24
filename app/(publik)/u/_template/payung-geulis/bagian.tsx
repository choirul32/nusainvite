/* eslint-disable @next/next/no-img-element */
import type { CSSProperties } from 'react';
import { CatatanAcara, FotoOrang, TautanAcara, TeksOrang, TeksSesi, urut } from '../adat/umum';
import type { DataAcara, DataOrang } from '../popup-jawa/tipe';
import { MERPATI, PAYUNG, SAMPING } from './aset';

/* Bagian statis Payung Geulis (server component). */

export function Mempelai({ orang }: { orang: [DataOrang, DataOrang] }) {
  return (
    <div className="pg-pasangan">
      {orang.map((o, i) => {
        const p = i === 0 ? PAYUNG.merah : PAYUNG.toska;
        return (
          <article key={i} style={urut(i)}>
            <div className="pg-bingkai">
              <i><img src={p.src} alt="" width={p.w} height={p.h} loading="lazy" draggable={false} /></i>
              <div><FotoOrang o={o} /></div>
            </div>
            <TeksOrang o={o} />
          </article>
        );
      })}
    </div>
  );
}

/** Tiap sesi digantung di gagang payung dan berayun seperti bandul saat muncul. */
export function Acara({ d }: { d: DataAcara }) {
  return (
    <>
      <ul className="pg-gantung">
        {d.sesi.map((s, i) => {
          const g = SAMPING[i % 2];
          return (
            <li key={s.id} style={{ ...urut(i), '--arah': i % 2 ? -1 : 1 } as CSSProperties}>
              <img src={g.src} alt="" width={g.w} height={g.h} loading="lazy" draggable={false} />
              <TeksSesi s={s} />
            </li>
          );
        })}
      </ul>
      <TautanAcara d={d} />
      <CatatanAcara d={d} />
    </>
  );
}

/** Sepasang merpati dilepas bersamaan, seperti dalam ngaleupaskeun japati. */
export function Merpati() {
  return (
    <div className="pg-merpati" aria-hidden="true">
      {[1, 2].map((n) => <i key={n} className={`pg-burung-${n}`}><b style={{ backgroundImage: `url(${MERPATI.src})` }} /></i>)}
    </div>
  );
}
