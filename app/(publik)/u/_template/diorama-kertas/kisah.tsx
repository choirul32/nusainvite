import type { InfoBab, Momen } from './data';
import { Bab } from './umum';

/* Kisah: linimasa kartu kertas pop-up bergambar ilustrasi bawaan. */

export default function Kisah({ info, momen }: { info: InfoBab; momen: Momen[] }) {
  return (
    <Bab info={info} label="Perjalanan" judul="Kisah Dua Langkah">
      <ol className="dk-linimasa">
        {momen.map((m, i) => (
          <li className="dk-momen dk-muncul dk-popup" key={i}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={m.gambar} alt="" loading="lazy" />
            {m.tahun ? <span className="dk-thn">{m.tahun}</span> : null}
            {m.judul ? <h3>{m.judul}</h3> : null}
            {m.teks ? <p>{m.teks}</p> : null}
          </li>
        ))}
      </ol>
    </Bab>
  );
}
