import type { CSSProperties } from 'react';
import { CatatanAcara, FotoOrang, Kutipan, TautanAcara, TeksOrang, TeksSesi } from '../adat/umum';
import type { DataAcara, DataKisah, DataKutipan, DataOrang } from '../popup-jawa/tipe';
import { Perca, Rangkai } from './hiasan';
import { Anjing, Ayam } from './pulau';

/** Kutipan disulam di kain linen yang dibentang pada bingkai kayu. */
export function Sampler({ d }: { d: DataKutipan }) {
  return <div className="kb-sampler ad-m"><div><i className="kb-silang" aria-hidden="true" /><Kutipan d={d} /><i className="kb-silang kb-silang-bunga" aria-hidden="true" /></div></div>;
}

/** Potret berbingkai perca di dinding lumbung, disandarkan pada papan perca yang lebih besar. */
export function Mempelai({ d }: { d: DataOrang[] }) {
  return (
    <div className="kb-mempelai">
      {d.map((o, i) => (
        <article key={i} className="ad-muncul">
          <div className="kb-potret">
            <Perca benih={i ? 6 : 44} warna={i ? [3, 2, 0, 1, 4] : [2, 3, 0, 1, 4]} />
            <div className="kb-foto"><FotoOrang o={o} /></div>
            <Rangkai />
            <Rangkai kelas="kb-rangkai-2" />
          </div>
          <TeksOrang o={o} />
        </article>
      ))}
      <Anjing />
    </div>
  );
}

/** Tiap sesi selembar papan tulis kayu dengan ornamen kapur. */
export function Acara({ d }: { d: DataAcara }) {
  return (
    <>
      <ul className="kb-acara">
        {d.sesi.map((s, i) => (
          <li key={s.id} className="ad-muncul">
            {i === 0 ? <Ayam /> : null}
            <div className="kb-kapur"><i aria-hidden="true" /><i aria-hidden="true" /><i aria-hidden="true" /><i aria-hidden="true" /><span className="kb-garis-kapur" aria-hidden="true" /><TeksSesi s={s} /><span className="kb-garis-kapur" aria-hidden="true" /></div>
          </li>
        ))}
      </ul>
      <TautanAcara d={d} />
      <CatatanAcara d={d} />
    </>
  );
}

const BLOK = [31, 48, 12, 23, 37, 1];
/** Kisah dijahit menjadi selimut perca: tiap momen satu blok yang menyusun dirinya saat dilewati. */
export function Kisah({ kisah }: { kisah: DataKisah[] }) {
  return (
    <ol className="kb-kisah">
      {kisah.map((k, i) => (
        <li key={i} className="ad-muncul" style={{ '--i': i } as CSSProperties}>
          <Perca benih={BLOK[i % BLOK.length]} />
          <div>
            {k.tahun ? <p className="kb-tahun">{k.tahun}</p> : null}
            <h3>{k.judul}</h3>
            {k.teks ? <p>{k.teks}</p> : null}
          </div>
        </li>
      ))}
    </ol>
  );
}
