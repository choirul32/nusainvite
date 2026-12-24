/* eslint-disable @next/next/no-img-element */
import type { CSSProperties } from 'react';
import { CatatanAcara, Kutipan, TautanAcara, TeksSesi } from '../adat/umum';
import type { DataAcara, DataKutipan } from '../popup-jawa/tipe';
import { DAHLIA, KRISAN, LOKET, MAWAR, NGENGAT, PROYEKTOR } from './aset';
import { Kejar, Tokoh } from './pulau';

/** Layar tancap: kutipan di dalam cahaya proyektor. */
export function LayarTancap({ d }: { d: DataKutipan }) {
  return (
    <div className="pm-bioskop">
      <div className="pm-sorot" aria-hidden="true">{Array.from({ length: 12 }, (_, i) => <i key={i} style={{ '--i': i } as CSSProperties} />)}</div>
      <div className="pm-layar"><Kutipan d={d} /></div>
      {[0, 1].map((i) => <img key={i} className={`pm-ngengat pm-ngengat-${i}`} src={NGENGAT.src} alt="" width={NGENGAT.w} height={NGENGAT.h} loading="lazy" draggable={false} />)}
      <img className="pm-proyektor" src={PROYEKTOR.src} alt="" width={PROYEKTOR.w} height={PROYEKTOR.h} loading="lazy" draggable={false} />
      <Tokoh siapa="anak" />
    </div>
  );
}

const CAP = [DAHLIA, KRISAN, MAWAR];
/** Tiap sesi selembar tiket yang keluar dari loket. */
export function Acara({ d }: { d: DataAcara }) {
  return (
    <>
      <div className="pm-loket">
        <Tokoh siapa="kucing" />
        <img src={LOKET.src} alt="" width={LOKET.w} height={LOKET.h} loading="lazy" draggable={false} />
        <Kejar sudut={4} jarak={14} kelas="pm-kejar-loket" />
      </div>
      <ul className="pm-tiket">
        {d.sesi.map((s, i) => (
          <li key={s.id} className="ad-muncul">
            <span aria-hidden="true"><img src={CAP[i % 3].src} alt="" loading="lazy" draggable={false} /></span>
            <TeksSesi s={s} />
          </li>
        ))}
      </ul>
      <TautanAcara d={d} />
      <CatatanAcara d={d} />
    </>
  );
}
