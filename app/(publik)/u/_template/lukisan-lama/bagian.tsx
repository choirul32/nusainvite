/* eslint-disable @next/next/no-img-element */
import type { CSSProperties, ReactNode } from 'react';
import { CatatanAcara, FotoOrang, Kutipan, TautanAcara, TeksOrang, TeksSesi } from '../adat/umum';
import type { DataAcara, DataKisah, DataKutipan, DataOrang } from '../popup-jawa/tipe';
import { KISAH, RANGKAI, RUMPUN, type KodeLukisan } from './aset';
import { Kupu } from './hiasan';
import { Juntai, LukisanKecil, Potret } from './pulau';

type PropsRuang = { kunci: string; judul?: string; warna?: KodeLukisan | 'kayu'; /** Bunga lukisan yang menjuntai dari lis di atas judul. */ juntai?: KodeLukisan; hias?: ReactNode; children: ReactNode };
/** Satu bagian = satu dinding berwarna lukisannya, dibatasi lis bersepuh. */
export function Ruang({ kunci, judul, warna, juntai, hias, children }: PropsRuang) {
  return (
    <section className={`ad-bagian ad-b-${kunci} ll-ruang${warna ? ` ll-w-${warna}` : ''}${juntai ? ' ll-berjuntai' : ''}`} aria-label={judul}>
      {hias}
      {warna ? <><i className="ll-damas" aria-hidden="true" /><i className="ll-cahaya" aria-hidden="true" /></> : null}
      <i className="ll-lis" aria-hidden="true" />
      {juntai ? <Juntai kode={juntai} /> : null}
      <div className="ad-kolom">
        {judul ? <h2 className="ad-judul ad-m">{judul}</h2> : null}
        {children}
      </div>
    </section>
  );
}

export const Label = ({ kelas = '', children }: { kelas?: string; children: ReactNode }) => <div className={`ll-label ${kelas}`}><div className="ll-isi">{children}</div></div>;

/** Rumpun yang mula-mula memenuhi tengah lukisan, lalu menyibak ke tepi. */
const Rumpun = ({ ke }: { ke: number }) => {
  const { i, x0, y0, t0, r0 } = RANGKAI[ke]; const g = RUMPUN[i];
  return <i className={`ll-rumpun ll-rumpun-${i}`} aria-hidden="true" style={{ '--x0': `${x0}svh`, '--y0': `${y0}svh`, '--t0': `${t0}svh`, '--r0': `${r0}deg`, aspectRatio: `${g.w} / ${g.h}` } as CSSProperties}><img src={g.src} alt="" width={g.w} height={g.h} draggable={false} /></i>;
};
export const BelakangSampul = () => <><i className="ll-pendar" aria-hidden="true" /><Rumpun ke={0} /><Rumpun ke={1} /></>;
export const DepanSampul = () => <><Rumpun ke={2} /><Rumpun ke={3} /><div className="ll-papan" aria-hidden="true"><i className="ll-damas" /><i className="ll-lis" /></div><Kupu jenis="jingga" gaya={{ left: '5%', top: '17svh', '--dari': '-46vw' }} /></>;

export const Petikan = ({ d }: { d: DataKutipan }) => <Label kelas="ll-petikan"><Kutipan d={d} /></Label>;

export function Mempelai({ d }: { d: DataOrang[] }) {
  return (
    <div className="ll-mempelai">
      {d.map((o, i) => <article key={i}><Potret nama={o.nama} ke={i}><FotoOrang o={o} /></Potret><Label><TeksOrang o={o} /></Label></article>)}
    </div>
  );
}

export function Acara({ d }: { d: DataAcara }) {
  return (
    <>
      <ul className="ll-acara">{d.sesi.map((s, i) => <li key={s.id} className="ad-muncul"><Label><TeksSesi s={s} /></Label><img className="ll-hias-acara" src={RUMPUN[(i + 2) % 4].src} alt="" loading="lazy" draggable={false} /></li>)}</ul>
      {d.mapsUrl || d.liveUrl || d.dresscode || d.catatan.length ? <Label kelas="ll-lanjut"><TautanAcara d={d} /><CatatanAcara d={d} /></Label> : null}
    </>
  );
}

/** Tiap momen satu lukisan kecil yang dibersihkan saat terlihat. */
export const Kisah = ({ kisah }: { kisah: DataKisah[] }) => (
  <ol className="ll-kisah">
    {kisah.map((k, i) => <li key={i}><LukisanKecil g={KISAH[i % KISAH.length]} ke={i} /><Label>{k.tahun ? <p className="ll-tahun">{k.tahun}</p> : null}<h3>{k.judul}</h3>{k.teks ? <p>{k.teks}</p> : null}</Label></li>)}
  </ol>
);
