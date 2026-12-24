/* eslint-disable @next/next/no-img-element */
import type { CSSProperties } from 'react';
import { CatatanAcara, FotoOrang, TautanAcara, TeksOrang, TeksSesi, utuh } from '../adat/umum';
import type { DataAcara, DataKisah, DataKutipan, DataOrang } from '../popup-jawa/tipe';
import { DAHAN } from './aset';
import Kapal from './kapal';
import Ombak from './ombak';

/* Bagian statis Layar Pinisi (server component). Isinya ditulis di layar yang terpasang di tiang. */

export const Dahan = ({ kanan }: { kanan?: boolean }) => <i className={`pn-ranting${kanan ? ' pn-ranting-kanan' : ''}`} aria-hidden="true"><img src={DAHAN.src} alt="" width={DAHAN.w} height={DAHAN.h} loading="lazy" draggable={false} /></i>;

export function Kutipan({ d }: { d: DataKutipan }) {
  return (
    <blockquote className="pn-layar-besar ad-m"><div>
      <p>{utuh(d.teks)}</p>
      {d.sumber ? <cite>{d.sumber}</cite> : null}
    </div></blockquote>
  );
}

export function Mempelai({ orang }: { orang: [DataOrang, DataOrang] }) {
  return (
    <div className="pn-pasangan">
      {orang.map((o, i) => (
        <article key={i} className="ad-muncul">
          <div className="pn-tiang"><div className="pn-kembang"><i aria-hidden="true" /><div><FotoOrang o={o} /></div></div></div>
          <TeksOrang o={o} />
        </article>
      ))}
    </div>
  );
}

/* Walasuji: bilah bambu dua arah yang teranyam menjadi belah ketupat (sulapa eppa). */
const BILAH = Array.from({ length: 15 }, (_, i) => i);
function Walasuji() {
  return (
    <svg className="pn-walasuji" viewBox="0 0 364 92" aria-hidden="true">
      {(['#6d4a12', '#e9c65c'] as const).map((w, lapis) => BILAH.flatMap((i) => {
        const x = i * 28 - 28;
        return [[x, 88, x + 84, 4], [x, 4, x + 84, 88]].map(([x1, y1, x2, y2], arah) => (
          <line key={`${lapis}${i}${arah}`} x1={x1} y1={y1} x2={x2} y2={y2} stroke={w} strokeWidth={lapis ? 5 : 8.5} strokeLinecap="round" pathLength={1} style={{ '--i': i + arah * 5 } as CSSProperties} />
        ));
      }))}
      {[4, 88].map((y) => <path key={y} d={`M4 ${y}H360`} stroke="#6d4a12" strokeWidth="9" strokeLinecap="round" />)}
      {[4, 88].map((y) => <path key={y} d={`M4 ${y}H360`} stroke="#f0d27a" strokeWidth="5" strokeLinecap="round" />)}
    </svg>
  );
}

/** Tiap sesi berdiri di balik gerbang walasuji. */
export function Acara({ d }: { d: DataAcara }) {
  return (
    <>
      <ul className="pn-gerbang">
        {d.sesi.map((s) => <li key={s.id} className="ad-muncul"><Walasuji /><TeksSesi s={s} /></li>)}
      </ul>
      <TautanAcara d={d} />
      <CatatanAcara d={d} />
    </>
  );
}

/** Satu tiang tinggi; tiap momen selembar layar yang terkembang darinya. */
export function Kisah({ kisah }: { kisah: DataKisah[] }) {
  return (
    <ol className="pn-kisah">
      {kisah.map((k, i) => (
        <li key={i} className="ad-muncul"><div>
          {k.tahun ? <p className="pn-tahun">{k.tahun}</p> : null}
          <h3>{k.judul}</h3>
          {k.teks ? <p>{k.teks}</p> : null}
        </div></li>
      ))}
    </ol>
  );
}

/** Pinisi berlayar menyeberangi laut bunga di malam berbintang. */
export function Berlayar() {
  return (
    <div className="pn-berlayar" aria-hidden="true">
      <Ombak n={1} /><Kapal /><Ombak n={2} /><Ombak n={3} />
    </div>
  );
}
