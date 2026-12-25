/* eslint-disable @next/next/no-img-element */
import type { CSSProperties, ReactNode } from 'react';
import { CatatanAcara, FotoOrang, Kutipan, TautanAcara, TeksOrang, TeksSesi } from '../adat/umum';
import type { DataAcara, DataKutipan, DataOrang } from '../popup-jawa/tipe';
import { TANGKAI, type Tangkai } from './aset';
import type { Kode } from './motif';
import { Mekar, Potret } from './pulau';

type PropsRuang = {
  kunci: string; judul?: string; /** Kertas dindingnya; tanpa motif = plester polos. */ motif?: Kode;
  /** Nomor pita cetak dan lis kayu di tepi atas; tanpa lis, tepinya sobekan. */ lis?: 1 | 2 | 3;
  /** Banyaknya bunga yang timbul. */ padat?: number; hias?: ReactNode; children: ReactNode;
};

/** Satu bagian = satu kertas dinding, bertemu dengan yang sebelumnya lewat sobekan atau lis kayu berpita. */
export function Ruang({ kunci, judul, motif, lis, padat, hias, children }: PropsRuang) {
  return (
    <section className={`ad-bagian ad-b-${kunci} db-ruang${motif ? '' : ' db-plester'}${lis ? ' db-berlis' : ''}`} aria-label={judul} style={motif ? ({ '--motif': `var(--d-${motif})` } as CSSProperties) : undefined}>
      {hias}
      {motif ? <Mekar motif={motif} benih={kunci.length + (lis ?? 0)} padat={padat} /> : null}
      {lis ? <div className={`db-lis db-pita-${lis}`} aria-hidden="true"><i /></div> : <div className={`db-tepi${kunci.length % 2 ? ' db-tepi-dua' : ''}`} aria-hidden="true"><i /><i /></div>}
      <div className="ad-kolom">
        {judul ? <header className="db-judul"><h2 className="ad-judul ad-m">{judul}</h2></header> : null}
        {children}
      </div>
    </section>
  );
}

type PropsContoh = { warna?: 'zaitun' | 'merah' | 'nila' | 'polos'; kelas?: string; /** Tangkai di sudut kanan atas dan kiri bawah. */ tangkai?: [Tangkai | null, Tangkai | null]; children: ReactNode };
/** Selembar kertas contoh bergerigi, tempat semua tulisan. */
export function Contoh({ warna = 'zaitun', kelas = '', tangkai, children }: PropsContoh) {
  return (
    <div className={`db-contoh db-${warna} ${kelas}`}>
      {children}
      {tangkai?.map((t, i) => (t ? <img key={i} className={`db-tangkai${i ? ' db-tangkai-bawah' : ''}`} src={TANGKAI[t].src} alt="" width={TANGKAI[t].w} height={TANGKAI[t].h} loading="lazy" draggable={false} /> : null))}
    </div>
  );
}

export const Petikan = ({ d }: { d: DataKutipan }) => <Contoh warna="nila" kelas="db-petikan" tangkai={['klematis', 'bakung']}><Kutipan d={d} /></Contoh>;

export function Mempelai({ d }: { d: DataOrang[] }) {
  return (
    <div className="db-mempelai">
      {d.map((o, i) => (
        <article key={i}>
          <Potret nama={o.nama} ke={i}><FotoOrang o={o} /></Potret>
          <Contoh warna={i ? 'zaitun' : 'merah'} tangkai={i ? ['kenanga', null] : ['sepatu', null]}><TeksOrang o={o} /></Contoh>
        </article>
      ))}
    </div>
  );
}

const CUPLIK: [Kode, Tangkai][] = [['bugenvil', 'bugenvil'], ['klematis', 'klematis'], ['peoni', 'peoni']];
export function Acara({ d }: { d: DataAcara }) {
  return (
    <>
      <ul className="db-acara">
        {d.sesi.map((s, i) => {
          const [m, t] = CUPLIK[i % 3];
          return <li key={s.id} className="ad-muncul"><i className="db-cuplik" aria-hidden="true" style={{ '--motif': `var(--d-${m})` } as CSSProperties} /><Contoh warna={i % 2 ? 'nila' : 'merah'} tangkai={[t, null]}><TeksSesi s={s} /></Contoh></li>;
        })}
      </ul>
      {d.mapsUrl || d.liveUrl || d.dresscode || d.catatan.length ? <Contoh warna="zaitun" kelas="db-lanjut" tangkai={[null, 'bakung']}><TautanAcara d={d} /><CatatanAcara d={d} /></Contoh> : null}
    </>
  );
}
