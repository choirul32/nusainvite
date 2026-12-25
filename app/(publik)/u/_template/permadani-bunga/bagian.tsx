/* eslint-disable @next/next/no-img-element */
import type { CSSProperties, ReactNode } from 'react';
import { CatatanAcara, FotoOrang, Kutipan, TautanAcara, TeksOrang, TeksSesi } from '../adat/umum';
import type { DataAcara, DataKutipan, DataOrang } from '../popup-jawa/tipe';
import { RUMPUN, TANAMAN, type KodeHewan, type KodeKain, type Lis } from './aset';
import { Hewan, Kain, Potret } from './pulau';

type PropsRuang = { kunci: string; judul?: string; kain?: KodeKain; /** Lis berumbai di tepi atas. */ lis: Lis; hias?: ReactNode; children: ReactNode };
/** Satu bagian = selembar kain yang menenun dirinya. Tepi atasnya lis dan rumbai kain sebelumnya. */
export function Ruang({ kunci, judul, kain, lis, hias, children }: PropsRuang) {
  return (
    <section className={`ad-bagian ad-b-${kunci} pb-ruang${kain ? ` pb-r-${kain}` : ' pb-polos'}`} aria-label={judul}>
      {hias}
      {kain ? <Kain kode={kain} /> : null}
      <div className={`pb-lis pb-l-${lis}`} aria-hidden="true" />
      <div className="ad-kolom">
        {judul ? <header className="pb-judul ad-m"><h2 className="ad-judul">{judul}</h2></header> : null}
        {children}
      </div>
    </section>
  );
}

/** Tanaman yang berdiri di belakang tepi atas panel. Tiap tanaman tumbuh sendiri saat bagiannya terlihat. */
function Semak({ isi }: { isi: number[] }) {
  return (
    <div className="pb-semak" aria-hidden="true">
      {isi.map((k, i) => { const x = TANAMAN[k]; return <i key={i} style={{ '--x': isi.length < 2 ? 0.5 : i / (isi.length - 1), '--i': i, '--t': 0.78 + ((k * 7 + i * 3) % 5) * 0.075 } as CSSProperties}><img src={x.src} alt="" width={x.w} height={x.h} loading="lazy" draggable={false} /></i>; })}
    </div>
  );
}

type PropsPanel = { bingkai?: Lis; kelas?: string; semak?: number[]; /** Hewan yang duduk di tepi atas. */ hewan?: KodeHewan; kiri?: boolean; children: ReactNode };
/** Panel wol krem berbingkai tenun: tempat semua tulisan. */
export function Panel({ bingkai = 'merah', kelas = '', semak, hewan, kiri, children }: PropsPanel) {
  return (
    <div className={`pb-panel ${kelas}`}>
      {semak ? <Semak isi={semak} /> : null}
      {hewan ? <Hewan siapa={hewan} kelas={kiri ? 'pb-duduk pb-kiri' : 'pb-duduk'} /> : null}
      <div className={`pb-wol pb-b-${bingkai}`}>{children}</div>
    </div>
  );
}

/** Rumpun, hewan, dan papan nama di kaki sampul. */
export function DepanSampul() {
  const rumpun = (i: number, kelas: string) => <i className={`pb-rumpun ${kelas}`} aria-hidden="true"><img src={RUMPUN[i].src} alt="" width={RUMPUN[i].w} height={RUMPUN[i].h} draggable={false} /></i>;
  return (
    <>
      {rumpun(0, 'pb-rumpun-kiri')}{rumpun(1, 'pb-rumpun-kanan')}
      <div className="pb-papan" aria-hidden="true"><i className="pb-lis pb-l-malam" /></div>
      <div className="tm-tanpa-ketuk pb-kawan"><Hewan siapa="kelinci" kelas="pb-sampul-kelinci" /><Hewan siapa="landak" kelas="pb-sampul-landak" /></div>
    </>
  );
}

export const Petikan = ({ d }: { d: DataKutipan }) => <Panel bingkai="mustar" kelas="pb-petikan" semak={[12, 1, 16, 9, 8, 3, 13]} hewan="rusa"><Kutipan d={d} /></Panel>;

export function Mempelai({ d }: { d: DataOrang[] }) {
  return (
    <div className="pb-mempelai">
      {d.map((o, i) => (
        <article key={i}>
          <Potret nama={o.nama} ke={i}><FotoOrang o={o} /></Potret>
          <Panel bingkai={i ? 'malam' : 'merah'} hewan={i ? 'rubah' : 'robin'} kiri={i === 1}><TeksOrang o={o} /></Panel>
        </article>
      ))}
    </div>
  );
}

const HIAS: [Lis, number[], KodeHewan][] = [['merah', [15, 5, 0, 10, 3, 7], 'landak'], ['mustar', [17, 9, 11, 0, 14, 4], 'kelinci'], ['malam', [6, 13, 2, 9, 16, 5], 'kuau']];
export function Acara({ d }: { d: DataAcara }) {
  return (
    <>
      <ul className="pb-acara">{d.sesi.map((s, i) => { const [b, t, h] = HIAS[i % 3]; return <li key={s.id}><Panel bingkai={b} semak={t} hewan={h} kiri={i % 2 === 1}><TeksSesi s={s} /></Panel></li>; })}</ul>
      {d.mapsUrl || d.liveUrl || d.dresscode || d.catatan.length ? <Panel bingkai="malam" kelas="pb-lanjut" semak={[10, 14, 7, 4, 1, 12, 6]}><TautanAcara d={d} /><CatatanAcara d={d} /></Panel> : null}
    </>
  );
}
