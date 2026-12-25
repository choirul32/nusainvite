import type { ReactNode } from 'react';
import { CatatanAcara, FotoOrang, Kutipan, TautanAcara, TeksOrang, TeksSesi } from '../adat/umum';
import type { DataAcara, DataKutipan, DataOrang } from '../popup-jawa/tipe';
import type { Bentuk } from './bentuk';
import { Cahaya, Papan, Potret, Relief } from './pulau';

type PropsRuang = {
  kunci: string; dinding: 'kapur' | 'hijau' | 'merah' | 'jati' | 'muda' | 'senja'; judul?: string;
  /** Lis ukir di tepi atas bagian. */ lis?: Omit<Extract<Bentuk, { jenis: 'lis' }>, 'jenis'>;
  /** Sulur besar di sisi kiri dan kanan. */ sulur?: [number, number]; hias?: ReactNode; children: ReactNode;
};

/** Satu bagian = satu dinding dengan lis, sulur, dan cahayanya sendiri. */
export function Ruang({ kunci, dinding, judul, lis, sulur, hias, children }: PropsRuang) {
  return (
    <section className={`ad-bagian ad-b-${kunci} uj-ruang uj-di-${dinding}`} aria-label={judul}>
      {dinding === 'kapur' || dinding === 'muda' ? <Cahaya balik={dinding === 'muda'} /> : null}
      {hias}
      {sulur ? <><Relief kelas="uj-sulur" b={{ jenis: 'rimbun', benih: sulur[0], burung: sulur[0] % 2 === 0 }} /><Relief kelas="uj-sulur uj-sulur-kanan" b={{ jenis: 'rimbun', benih: sulur[1], warna: ['emas', 'kayu', 'merah', 'hijau', 'kayu'] }} /></> : null}
      {lis ? <Relief kelas="uj-lis" b={{ jenis: 'lis', ...lis }} /> : null}
      <div className="ad-kolom">
        {judul ? <header className="uj-judul"><h2 className="ad-judul ad-m">{judul}</h2><Relief kelas="uj-sela" b={{ jenis: 'sela', benih: judul.length }} /></header> : null}
        {children}
      </div>
    </section>
  );
}

export const Petikan = ({ d }: { d: DataKutipan }) => <Papan o={{ pita: 'patran', rumpun: [0, 2], benih: 2, burung: true, l: 30 }} kelas="uj-petikan"><Kutipan d={d} /></Papan>;

export function Mempelai({ d }: { d: DataOrang[] }) {
  return <div className="uj-mempelai">{d.map((o, i) => <article key={i}><Potret nama={o.nama} ke={i}><FotoOrang o={o} /></Potret><TeksOrang o={o} /></article>)}</div>;
}

export function Acara({ d }: { d: DataAcara }) {
  return (
    <>
      <ul className="uj-acara">
        {d.sesi.map((s, i) => <li key={s.id}><Papan o={{ pita: i % 2 ? 'awan' : 'tumpal', kode: i % 2 ? 'kayu' : 'emas', rumpun: i % 2 ? [3] : [1], benih: 8 + i, l: 28, bunga: i % 2 ? 'ketupat' : 'bintang', rupa: { tanah: i % 2 ? 'gelap' : 'merah' } }}><TeksSesi s={s} /></Papan></li>)}
      </ul>
      {d.mapsUrl || d.liveUrl || d.dresscode || d.catatan.length ? <Papan o={{ pita: 'sulur', rumpun: [], benih: 14, l: 24, rupa: { tanah: 'hijau' } }} kelas="uj-lanjut"><TautanAcara d={d} /><CatatanAcara d={d} /></Papan> : null}
    </>
  );
}
