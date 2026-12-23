import type { ReactNode } from 'react';
import Hitung from '../popup-jawa/hitung';
import type { DataDiorama, KunciAdegan } from './data';

/* Tulisan di dalam gerbang tiap adegan lorong. */

export type DataLorong = Pick<DataDiorama, 'adegan' | 'sampul' | 'kutipan' | 'mempelai' | 'hariH' | 'acara'>;

type Props = { kunci: KunciAdegan; d: DataLorong; /** Adegan penutup lorong; memuat tombol masuk ke halaman. */ terakhir: boolean; onBuka: () => void; onMasuk: () => void };

/** Ukuran huruf ayat mengecil untuk kutipan panjang supaya tetap muat di dalam gerbang. */
function kelasAyat(teks: string): string {
  return `dk-ayat${teks.length > 340 ? ' dk-sangat-panjang' : teks.length > 210 ? ' dk-panjang' : ''}`;
}

export default function IsiAdegan({ kunci, d, terakhir, onBuka, onMasuk }: Props): ReactNode {
  return (
    <>
      <Tulisan kunci={kunci} d={d} onBuka={onBuka} />
      {terakhir ? <div className="dk-masuk"><button className="dk-tombol" type="button" onClick={onMasuk}>Masuk ke Undangan</button></div> : null}
    </>
  );
}

function Tulisan({ kunci, d, onBuka }: Pick<Props, 'kunci' | 'd' | 'onBuka'>): ReactNode {
  switch (kunci) {
    case 'sampul': {
      const { nama1, nama2, tanggal, tamu, tagline } = d.sampul;
      return (
        <>
          <p className="dk-kecil">{tagline}</p>
          <h1 className="dk-nama-besar" style={{ ['--huruf' as string]: Math.max(nama1.length, nama2.length, 1) }}>{nama1}<span>&amp;</span>{nama2}</h1>
          {tanggal ? <p className="dk-tgl-sampul">{tanggal}</p> : null}
          <div className="dk-plakat"><small>Kepada Yth.</small><b>{tamu}</b></div>
          <div><button className="dk-tombol" type="button" onClick={onBuka}>Buka Undangan</button></div>
        </>
      );
    }
    case 'ayat':
      return d.kutipan ? (
        <>
          <p className="dk-kecil">Dengan penuh syukur</p>
          <p className={kelasAyat(d.kutipan.teks)}>{d.kutipan.teks}</p>
          {d.kutipan.sumber ? <p className="dk-ayat-sumber">{d.kutipan.sumber}</p> : null}
          <svg className="dk-garis-hias" viewBox="0 0 64 10" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="M0 5h24M40 5h24" /><path d="M32 1l4 4-4 4-4-4z" fill="currentColor" /></svg>
        </>
      ) : null;
    case 'mempelai':
      return (
        <>
          <p className="dk-kecil">Kami yang berbahagia</p>
          <div className="dk-pasangan">
            {d.mempelai.map((o, i) => (
              <figure className="dk-medali" key={i}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={o.gambar} alt={o.foto ? `Foto ${o.nama}` : ''} width={96} height={96} />
                <figcaption>
                  <b>{o.nama}</b>
                  {o.ortu ? <span>{o.ortu}</span> : null}
                  {o.ig ? <a href={`https://instagram.com/${o.ig}`} target="_blank" rel="noopener noreferrer">@{o.ig}</a> : null}
                </figcaption>
              </figure>
            ))}
          </div>
        </>
      );
    case 'tanggal':
      return d.hariH ? (
        <>
          <p className="dk-kecil">Hari yang kami nantikan</p>
          <p className="dk-hari">{d.hariH.hari}</p>
          <p className="dk-tgl-besar">{d.hariH.tanggal}<small>{d.hariH.tahun}</small></p>
          {d.acara ? <Hitung mulai={d.acara.sesi.map((s) => s.mulaiIso)} sekarangIso={d.acara.sekarangIso} teksSelesai="Acara telah berlangsung. Terima kasih atas doa restunya." /> : null}
          <p className="dk-jadwal-ringkas">
            {d.hariH.jadwal.map((s) => <span key={s.id}><b>{s.nama}</b> {s.jam}</span>)}
            {d.hariH.tempat ? <span>{d.hariH.tempat}</span> : null}
          </p>
        </>
      ) : null;
  }
}
