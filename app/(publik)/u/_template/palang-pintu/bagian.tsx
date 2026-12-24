/* eslint-disable @next/next/no-img-element */
import type { CSSProperties } from 'react';
import { CatatanAcara, FotoOrang, TautanAcara, TeksOrang, TeksSesi, urut, utuh } from '../adat/umum';
import type { DataAcara, DataKisah, DataKutipan, DataOrang } from '../popup-jawa/tipe';
import { PANTUN_PENUTUP, ROSET, ROSET_TOSKA, RUMAH, SEMAK, SILAKAN } from './aset';
import { Manggar, Ondel } from './panggung';

/* Bagian statis Palang Pintu (server component). */

export function Semak({ sisi = 'dua' }: { sisi?: 'kiri' | 'kanan' | 'dua' }) {
  return (
    <>
      {sisi !== 'kanan' ? <i className="pp-semak" aria-hidden="true"><img src={SEMAK.src} alt="" width={SEMAK.w} height={SEMAK.h} loading="lazy" draggable={false} /></i> : null}
      {sisi !== 'kiri' ? <i className="pp-semak pp-semak-kanan" aria-hidden="true"><img src={SEMAK.src} alt="" width={SEMAK.w} height={SEMAK.h} loading="lazy" draggable={false} /></i> : null}
    </>
  );
}

const Roset = ({ n, toska }: { n: number; toska?: boolean }) => <img className={`pp-roset pp-roset-${n}`} src={(toska ? ROSET_TOSKA : ROSET).src} alt="" width={200} height={201} loading="lazy" draggable={false} aria-hidden="true" />;

/** Kutipan dalam label korek api: bingkai berlapis dengan roset kertas berputar di sudutnya. */
export function Label({ d }: { d: DataKutipan }) {
  return (
    <blockquote className="pp-label ad-m">
      <Roset n={1} /><Roset n={2} toska /><Roset n={3} toska /><Roset n={4} />
      <p>{utuh(d.teks)}</p>
      {d.sumber ? <cite>{d.sumber}</cite> : null}
    </blockquote>
  );
}

export function Mempelai({ orang }: { orang: [DataOrang, DataOrang] }) {
  return (
    <div className="pp-pasangan">
      {orang.map((o, i) => (
        <article key={i} className="ad-muncul">
          <div className="pp-kartu-foto">
            <i className="pp-sinar-kecil" aria-hidden="true" />
            <div><FotoOrang o={o} /></div>
            <Roset n={1} toska={i === 1} /><Roset n={2} toska={i === 0} />
          </div>
          <TeksOrang o={o} />
        </article>
      ))}
    </div>
  );
}

/** Tiap sesi sehelai spanduk yang terbentang di antara dua tiang bambu. */
export function Acara({ d }: { d: DataAcara }) {
  return (
    <>
      <img className="pp-rumah ad-m" src={RUMAH.src} alt="" width={RUMAH.w} height={RUMAH.h} loading="lazy" draggable={false} />
      <ul className="pp-spanduk">
        {d.sesi.map((s, i) => <li key={s.id} className="ad-muncul" style={urut(i)}><div><TeksSesi s={s} /></div></li>)}
      </ul>
      <TautanAcara d={d} />
      <CatatanAcara d={d} />
    </>
  );
}

/** Kisah sebagai panel komik; tahunnya di dalam ledakan bintang. */
export function Komik({ kisah }: { kisah: DataKisah[] }) {
  return (
    <ol className="pp-komik">
      {kisah.map((k, i) => (
        <li key={i} className="ad-muncul">
          {k.tahun ? <p className="pp-tahun" style={{ '--h': Math.max(4, k.tahun.length) } as CSSProperties}><span>{k.tahun}</span></p> : null}
          <h3>{k.judul}</h3>
          {k.teks ? <p>{k.teks}</p> : null}
        </li>
      ))}
    </ol>
  );
}

/** Pantun penutup dan jawara yang mempersilakan, diapit ondel-ondel menari. */
export function Pamit() {
  return (
    <>
      <p className="pp-pantun ad-m">{PANTUN_PENUTUP.map((b) => <span key={b}>{b}</span>)}</p>
      <div className="pp-pamit ad-muncul" aria-hidden="true">
        <Manggar banyak={11} lebar={76} />
        <Ondel i={0} /><Ondel i={1} />
        <img src={SILAKAN.src} alt="" width={SILAKAN.w} height={SILAKAN.h} loading="lazy" draggable={false} />
      </div>
    </>
  );
}
