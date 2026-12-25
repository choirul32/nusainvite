/* eslint-disable @next/next/no-img-element */
import type { ReactNode } from 'react';
import { CatatanAcara, FotoOrang, Kutipan, TautanAcara, TeksOrang, TeksSesi } from '../adat/umum';
import type { DataAcara, DataKutipan, DataOrang } from '../popup-jawa/tipe';
import { KUNTUM, PITA, RUMPUN, type KodeLembar, type NamaKuntum, type NamaTangkai } from './aset';
import Kartu, { type Pasang } from './kartu';
import { Lembaran, NamaBunga, Potret } from './pulau';

type PropsRuang = { kunci: string; judul?: string; lembar?: KodeLembar; /** Bunga di label judul. */ kuntum?: NamaKuntum; hias?: ReactNode; children: ReactNode };
/** Satu bagian = selembar spesimen yang ditumpuk di atas lembar sebelumnya. */
export function Ruang({ kunci, judul, lembar, kuntum, hias, children }: PropsRuang) {
  const k = kuntum ? KUNTUM[kuntum] : null;
  return (
    <section className={`ad-bagian ad-b-${kunci} hb-ruang${lembar ? '' : ' hb-polos'}`} aria-label={judul}>
      {hias}
      {lembar ? <Lembaran kode={lembar} /> : null}
      <i className="hb-tepi" aria-hidden="true" />
      <div className="ad-kolom">
        {judul ? <header className="hb-judul"><h2 className="ad-judul ad-m">{judul}</h2>{k ? <img src={k.src} alt="" width={k.w} height={k.h} loading="lazy" draggable={false} /> : null}</header> : null}
        {children}
      </div>
    </section>
  );
}

/** Rumpun bunga di kaki sampul, papan nama dari kertas berserat, dan huruf bunganya. */
export function DepanSampul() {
  const rumpun = (i: number, kelas: string) => <i className={`hb-rumpun ${kelas}`} aria-hidden="true"><img src={RUMPUN[i].src} alt="" width={RUMPUN[i].w} height={RUMPUN[i].h} draggable={false} /></i>;
  return <>{rumpun(1, 'hb-rumpun-kiri')}{rumpun(0, 'hb-rumpun-kanan')}<div className="hb-nama" aria-hidden="true"><i className="hb-tepi" />{[0, 1].map((k) => <img key={k} src={PITA.src} alt="" width={PITA.w} height={PITA.h} draggable={false} />)}</div><NamaBunga /></>;
}

export const Petikan = ({ d }: { d: DataKutipan }) => <Kartu pasang="pita" kelas="hb-petikan" tangkai={['popi', 'delfin']}><Kutipan d={d} /></Kartu>;

export function Mempelai({ d }: { d: DataOrang[] }) {
  return (
    <div className="hb-mempelai">
      {d.map((o, i) => (
        <article key={i}>
          <Potret nama={o.nama} ke={i}><FotoOrang o={o} /></Potret>
          <Kartu pasang={i ? 'klip' : 'peniti'} tangkai={i ? [null, 'gandum'] : [null, 'lavender']}><TeksOrang o={o} /></Kartu>
        </article>
      ))}
    </div>
  );
}

const PASANG: Pasang[] = ['pita', 'peniti', 'klip'];
const TANGKAI_ACARA: [NamaTangkai | null, NamaTangkai | null][] = [['pansy', null], [null, 'delfin'], ['lavender', null]];
export function Acara({ d }: { d: DataAcara }) {
  return (
    <>
      <ul className="hb-acara">{d.sesi.map((s, i) => <li key={s.id} className="ad-muncul"><Kartu pasang={PASANG[i % 3]} tangkai={TANGKAI_ACARA[i % 3]}><TeksSesi s={s} /></Kartu></li>)}</ul>
      {d.mapsUrl || d.liveUrl || d.dresscode || d.catatan.length ? <Kartu pasang="klip" kelas="hb-lanjut" tangkai={['renda', null]}><TautanAcara d={d} /><CatatanAcara d={d} /></Kartu> : null}
    </>
  );
}
