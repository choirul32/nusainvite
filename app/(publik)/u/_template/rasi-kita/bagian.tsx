/* eslint-disable @next/next/no-img-element */
import { CatatanAcara, FotoOrang, TautanAcara, TeksOrang, TeksSesi } from '../adat/umum';
import type { DataAcara, DataOrang } from '../popup-jawa/tipe';
import { FAJAR } from './aset';
import { DuaSosok, KUNCI } from './dua';
import { Bintang } from './hiasan';
import { Potret } from './pulau';

const SEMUA = new Set(KUNCI);

export function Mempelai({ d }: { d: DataOrang[] }) {
  return (
    <div className="rk-mempelai">
      {d.map((o, i) => <article key={i} className="ad-muncul"><Potret nama={o.nama} mulai={i + 2}><FotoOrang o={o} /></Potret><TeksOrang o={o} /></article>)}
    </div>
  );
}

/** Tiap sesi selembar peta langit cetak dengan mawar arah bersudut. */
export function Acara({ d }: { d: DataAcara }) {
  return (
    <>
      <ul className="rk-acara">
        {d.sesi.map((s) => <li key={s.id} className="ad-muncul"><img src="/rasi-kita/kompas.svg" alt="" width={120} height={120} loading="lazy" draggable={false} /><TeksSesi s={s} /></li>)}
      </ul>
      <TautanAcara d={d} />
      <CatatanAcara d={d} />
    </>
  );
}

/** Kedua sosok, kini lengkap, di langit fajar. */
export const LangitFajar = () => <div className="rk-fajar" aria-hidden="true"><img src={FAJAR.src} alt="" width={FAJAR.w} height={FAJAR.h} loading="lazy" draggable={false} /></div>;
export const SosokAkhir = () => <svg className="rk-akhir ad-muncul" viewBox="-30 -10 460 480" aria-hidden="true"><DuaSosok nyala={SEMUA} /></svg>;
export const Pemisah = () => <svg className="rk-pemisah" viewBox="0 0 120 24" aria-hidden="true"><path d="M0 12H44M76 12H120M10 8L14 12L10 16M110 8L106 12L110 16" /><Bintang x={60} y={12} r={11} delapan /></svg>;
