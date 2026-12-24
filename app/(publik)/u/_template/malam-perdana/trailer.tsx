/* eslint-disable @next/next/no-img-element */
import type { CSSProperties } from 'react';
import type { DataSampul } from '../popup-jawa/tipe';
import type { Ragam } from './bidang';
import { besar, Bidang, Butiran } from './hiasan';

/** Foto untuk trailer. Semua boleh kosong; tanpa foto gambarnya memakai komposisi abstrak. */
export type FotoTrailer = { awal: string | null; akhir: string | null; satu: string | null; dua: string | null; /** satu dan dua tanpa latar */ potong: boolean };

type Adegan = { ragam: Ragam; benih: number; teks: string; kecil?: string; foto?: string | null; jenis: 'penuh' | 'orang'; letak: 'bawah' | 'atas' | 'tengah' };

/** Lima potongan gambar. Pergantiannya diatur CSS (--t = giliran), paling cepat satu kali per detik. */
export default function Trailer({ d, foto }: { d: DataSampul; foto: FotoTrailer }) {
  const adegan: Adegan[] = [
    { ragam: 'undakan', benih: 4, teks: 'Dua nama', foto: foto.awal, jenis: 'penuh', letak: 'bawah' },
    { ragam: 'berkas', benih: 8, teks: d.nama1, foto: foto.satu, jenis: 'orang', letak: 'bawah' },
    { ragam: 'sabetan', benih: 3, teks: d.nama2, foto: foto.dua, jenis: 'orang', letak: 'bawah' },
    { ragam: 'panah', benih: 2, teks: 'Satu cerita', foto: foto.akhir, jenis: 'penuh', letak: 'atas' },
    { ragam: 'pecahan', benih: 7, teks: 'Malam perdana', kecil: d.tanggal, jenis: 'penuh', letak: 'tengah' },
  ];
  return (
    <div className="mp-trailer" aria-hidden="true">
      {[3, 2, 1].map((x, i) => <div key={x} className={`mp-angka mp-angka-${i}`} style={{ '--t': i } as CSSProperties}><b>{x}</b><i /><div><b>{x}</b><i /></div></div>)}
      {adegan.map((a, i) => (
        <div key={i} className={`mp-adegan mp-${a.jenis} mp-letak-${a.letak}${a.foto ? '' : ' mp-tanpa-foto'}${foto.potong ? ' mp-potongan' : ''}`} style={{ '--t': i } as CSSProperties}>
          <Bidang ragam={a.ragam} benih={a.benih} />
          {a.foto ? <img src={a.foto} alt="" draggable={false} /> : null}
          <p style={besar(a.teks)}>{a.teks.split(/\s+/).map((k, j) => <span key={j} style={{ '--j': j } as CSSProperties}>{k}</span>)}{a.kecil ? <small>{a.kecil}</small> : null}</p>
        </div>
      ))}
      <Butiran />
      <i className="mp-bilah" /><i className="mp-bilah" />
    </div>
  );
}
