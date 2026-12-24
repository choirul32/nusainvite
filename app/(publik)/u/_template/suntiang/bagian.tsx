/* eslint-disable @next/next/no-img-element */
import Rumpun from '../adat/rumpun';
import { CatatanAcara, FotoOrang, TautanAcara, TeksOrang, TeksSesi, urut } from '../adat/umum';
import type { DataAcara, DataOrang } from '../popup-jawa/tipe';
import { KAKI, RUMAH, SUDUT, UNTAIAN } from './aset';
import { Kupu, Marawa } from './panggung';

/* Bagian statis Suntiang (server component). */

/** Sulaman bunga di sudut bagian. */
export function Sudut({ sisi }: { sisi: 'kiri' | 'kanan' | 'dua' }) {
  return (
    <>
      {sisi !== 'kanan' ? <i className="mn-pojok" aria-hidden="true"><img src={SUDUT.src} alt="" width={SUDUT.w} height={SUDUT.h} loading="lazy" draggable={false} /></i> : null}
      {sisi !== 'kiri' ? <i className="mn-pojok mn-pojok-kanan" aria-hidden="true"><img src={SUDUT.src} alt="" width={SUDUT.w} height={SUDUT.h} loading="lazy" draggable={false} /></i> : null}
    </>
  );
}

export const Untaian = () => <i className="mn-gantungan" aria-hidden="true"><img src={UNTAIAN.src} alt="" width={UNTAIAN.w} height={UNTAIAN.h} loading="lazy" draggable={false} /></i>;

/** Potret di ambang rumah gadang; dinding di kedua sisinya tertutup rumpun bunga sulam. */
export function Mempelai({ orang }: { orang: [DataOrang, DataOrang] }) {
  return (
    <div className="mn-pasangan">
      {orang.map((o, i) => (
        <article key={i} className="ad-muncul">
          <div className="mn-gonjong">
            <img src={RUMAH.src} alt="" width={RUMAH.w} height={RUMAH.h} loading="lazy" draggable={false} />
            <div><FotoOrang o={o} /></div>
            <Rumpun helai={KAKI} kelas="mn-kaki" jeda={110} mulai={700} />
          </div>
          <TeksOrang o={o} />
        </article>
      ))}
    </div>
  );
}

/** Kartu sesi tertutup kain songket yang tersingkap ke atas saat terlihat. */
export function Acara({ d }: { d: DataAcara }) {
  return (
    <>
      <ul className="mn-sesi">
        {d.sesi.map((s, i) => <li key={s.id} className="ad-muncul" style={urut(i)}><TeksSesi s={s} /></li>)}
      </ul>
      <TautanAcara d={d} />
      <CatatanAcara d={d} />
    </>
  );
}

export function Halaman() {
  return (
    <div className="mn-halaman ad-muncul" aria-hidden="true">
      <Marawa /><Marawa kelas="mn-marawa-kanan" />
      <img src={RUMAH.src} alt="" width={RUMAH.w} height={RUMAH.h} loading="lazy" draggable={false} />
      <Kupu n={3} /><Kupu n={4} />
    </div>
  );
}
