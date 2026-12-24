import { CatatanAcara, FotoOrang, Kutipan, TautanAcara, TeksOrang, TeksSesi } from '../adat/umum';
import type { DataAcara, DataKisah, DataKutipan, DataOrang } from '../popup-jawa/tipe';
import type { Isi } from './kuas';
import { Kertas, Petak, Potret } from './pulau';

export const Petikan = ({ d }: { d: DataKutipan }) => <Kertas benih={7} isi={['ketupat', 'liku', 'jalur']} kelas="tk-petikan"><Kutipan d={d} /></Kertas>;

export function Mempelai({ d }: { d: DataOrang[] }) {
  return (
    <div className="tk-mempelai">
      {d.map((o, i) => <article key={i}><Potret nama={o.nama} mulai={i}><FotoOrang o={o} /></Potret><Kertas benih={i * 3 + 9} isi={i ? ['papan', 'liku'] : ['daun', 'segi']} kelas="tk-orang"><TeksOrang o={o} /></Kertas></article>)}
    </div>
  );
}

const SESI: Isi[][] = [['liku', 'daun', 'ketupat'], ['jalur', 'segi', 'papan'], ['tulang', 'ketupat', 'rumput']];
export function Acara({ d }: { d: DataAcara }) {
  return (
    <>
      <ul className="tk-acara">{d.sesi.map((s, i) => <li key={s.id}><Kertas benih={i * 4 + 11} isi={SESI[i % 3]}><TeksSesi s={s} /></Kertas></li>)}</ul>
      {d.mapsUrl || d.liveUrl || d.dresscode || d.catatan.length ? <Kertas benih={27} isi={['rumput', 'liku']} kelas="tk-lanjut"><TautanAcara d={d} /><CatatanAcara d={d} /></Kertas> : null}
    </>
  );
}

const MOMEN: Isi[][] = [['#1d2c4d', 'papan', '#e2b04a', 'ketupat', '#b4512f', 'jalur'], ['daun', '#d69f95', 'liku', '#a24527', 'segi', '#ecdfc4'], ['rumput', '#e2b04a', 'tulang', '#1d2c4d', 'arsir', '#c98b84']];
/** Tiap momen satu lukisan kecil yang komposisinya berbeda. */
export function Kisah({ kisah }: { kisah: DataKisah[] }) {
  return (
    <ol className="tk-kisah">
      {kisah.map((k, i) => (
        <li key={i} className={`ad-muncul${i % 2 ? ' tk-balik' : ''}`}>
          <Petak benih={i * 7 + 4} n={11} isi={MOMEN[i % 3]} />
          <Kertas benih={i * 5 + 15} isi={i % 2 ? ['arsir', 'liku'] : ['segi', 'daun']}>{k.tahun ? <p className="tk-tahun">{k.tahun}</p> : null}<h3>{k.judul}</h3>{k.teks ? <p>{k.teks}</p> : null}</Kertas>
        </li>
      ))}
    </ol>
  );
}
