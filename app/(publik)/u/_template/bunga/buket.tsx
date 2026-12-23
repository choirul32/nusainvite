import type { CSSProperties } from 'react';
import { berkas, BIDANG, BUNGA, KERTAS_BELAKANG, KERTAS_DEPAN, PITA, TANGKAI, TINGGI_BERKAS, type Jenis } from './rangkai';

/* Buket dari tangkai WebP yang diputar di titik ikat. Semua ukuran dalam persen, jadi komponen yang
   sama dipakai untuk sampul, buket kecil di pojok, dan buket besar di RSVP.
   `ada` = jenis yang tampil; `ikat` = kertas membungkus dan pita terikat (tamu hadir). */

const persen = (n: number) => `${Math.round(n * 1000) / 1000}%`;

function letak(sudut: number, tinggi: number, lebarBerkas: number, i: number): CSSProperties {
  const lebar = (tinggi * lebarBerkas) / TINGGI_BERKAS;
  const atas = BIDANG.ikatY + BIDANG.ekor - tinggi;
  return {
    left: persen(((BIDANG.ikatX - lebar / 2) / BIDANG.l) * 100),
    top: persen((atas / BIDANG.t) * 100),
    width: persen((lebar / BIDANG.l) * 100),
    height: persen((tinggi / BIDANG.t) * 100),
    transformOrigin: `50% ${persen(((tinggi - BIDANG.ekor) / tinggi) * 100)}`,
    transform: `rotate(${sudut}deg)`,
    ['--i' as string]: i,
  };
}

type Props = { ada: readonly Jenis[]; bungkus?: boolean; ikat?: boolean; kelas?: string };

export default function Buket({ ada, bungkus, ikat, kelas }: Props) {
  const kotak = `0 0 ${BIDANG.l} ${BIDANG.t}`;
  return (
    <div className={`bk-buket${ikat ? ' bk-ikat' : ''}${kelas ? ` ${kelas}` : ''}`} aria-hidden="true">
      {bungkus ? <svg className="bk-b-belakang" viewBox={kotak}><path d={KERTAS_BELAKANG.d} fill={KERTAS_BELAKANG.warna} /></svg> : null}
      {TANGKAI.map((t, i) => (ada.includes(t.jenis) ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img key={i} className="bk-tangkai" src={berkas(t.jenis)} alt="" style={letak(t.sudut, t.tinggi, BUNGA[t.jenis].lebar, i)} />
      ) : null))}
      {bungkus ? (
        <>
          {KERTAS_DEPAN.map((k, i) => (
            <svg key={k.d} className={`bk-b-depan bk-b-depan-${i}`} viewBox={kotak}><path d={k.d} fill={k.warna} /></svg>
          ))}
          <svg className="bk-b-pita" viewBox={kotak}>{PITA.map((k) => <path key={k.d} d={k.d} fill={k.warna} />)}</svg>
        </>
      ) : null}
    </div>
  );
}
