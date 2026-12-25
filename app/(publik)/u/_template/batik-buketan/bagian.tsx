/* eslint-disable @next/next/no-img-element */
import type { CSSProperties, ReactNode } from 'react';
import { CatatanAcara, FotoOrang, Kutipan, TautanAcara, TeksOrang, TeksSesi } from '../adat/umum';
import type { DataAcara, DataKutipan, DataOrang } from '../popup-jawa/tipe';
import { RUMPUN, type KodeKain } from './aset';
import { Kain, Potret } from './pulau';

type PropsRuang = { kunci: string; judul?: string; kain?: KodeKain; /** Tata warna kedua. */ sore?: KodeKain; hias?: ReactNode; children: ReactNode };
/** Satu bagian = selembar kain. Tepi atasnya deret tumpal yang menindih kain sebelumnya. */
export function Ruang({ kunci, judul, kain, sore, hias, children }: PropsRuang) {
  return (
    <section className={`ad-bagian ad-b-${kunci} bb-ruang${kain ? '' : ' bb-polos'}`} aria-label={judul} style={kain ? ({ '--dasar': `var(--w-${kain})`, '--pekat': `var(--p-${kain})` } as CSSProperties) : undefined}>
      {hias}
      {kain ? <Kain kode={kain} sore={sore} /> : null}
      <div className="bb-tumpal" aria-hidden="true"><i /></div>
      <div className="ad-kolom">
        {judul ? <header className="bb-judul"><h2 className="ad-judul ad-m">{judul}</h2></header> : null}
        {children}
      </div>
    </section>
  );
}

export type Pita = 'pink' | 'toska' | 'merah' | 'biru' | 'kuning' | 'hijau';
type PropsMori = { pita?: Pita; kelas?: string; /** Nomor buket (1-4) di sudut kanan atas dan kiri bawah. */ tangkai?: [number | null, number | null]; children: ReactNode };
/** Selembar mori putih berpinggiran tumpal: tempat semua tulisan. */
export function Mori({ pita = 'merah', kelas = '', tangkai, children }: PropsMori) {
  return (
    <div className={`bb-mori bb-${pita} ${kelas}`}>
      {children}
      {tangkai?.map((t, i) => { const g = t ? RUMPUN[t - 1] : null; return g ? <img key={i} className={`bb-tangkai${i ? ' bb-tangkai-bawah' : ''}`} src={g.src} alt="" width={g.w} height={g.h} loading="lazy" draggable={false} /> : null; })}
    </div>
  );
}

/** Buket di kaki sampul dan papan nama bertepi tumpal. */
export function DepanSampul() {
  const buket = (i: number, kelas: string) => <i className={`bb-buket ${kelas}`} aria-hidden="true"><img src={RUMPUN[i].src} alt="" width={RUMPUN[i].w} height={RUMPUN[i].h} draggable={false} /></i>;
  return <>{buket(3, 'bb-buket-atas')}{buket(0, 'bb-buket-kiri')}{buket(1, 'bb-buket-kanan')}<div className="bb-papan" aria-hidden="true"><div className="bb-tumpal"><i /></div></div></>;
}

export const Petikan = ({ d }: { d: DataKutipan }) => <Mori pita="toska" kelas="bb-petikan" tangkai={[3, 2]}><Kutipan d={d} /></Mori>;

export function Mempelai({ d }: { d: DataOrang[] }) {
  return (
    <div className="bb-mempelai">
      {d.map((o, i) => (
        <article key={i}>
          <Potret nama={o.nama} ke={i}><FotoOrang o={o} /></Potret>
          <Mori pita={i ? 'biru' : 'pink'} tangkai={i ? [null, 1] : [null, 4]}><TeksOrang o={o} /></Mori>
        </article>
      ))}
    </div>
  );
}

const PITA: Pita[] = ['pink', 'biru', 'kuning'];
export function Acara({ d }: { d: DataAcara }) {
  return (
    <>
      <ul className="bb-acara">{d.sesi.map((s, i) => <li key={s.id} className="ad-muncul"><Mori pita={PITA[i % 3]} tangkai={i % 2 ? [null, (i % 4) + 1] : [(i % 4) + 2, null]}><TeksSesi s={s} /></Mori></li>)}</ul>
      {d.mapsUrl || d.liveUrl || d.dresscode || d.catatan.length ? <Mori pita="hijau" kelas="bb-lanjut"><TautanAcara d={d} /><CatatanAcara d={d} /></Mori> : null}
    </>
  );
}
