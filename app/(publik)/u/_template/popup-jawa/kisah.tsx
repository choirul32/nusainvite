import type { DataKisah } from './tipe';
import { gaya } from './umum';

/* Garis waktu kisah pasangan. Isi dari dasbor dirender sebagai teks. */

export default function Kisah({ kisah }: { kisah: DataKisah[] }) {
  return (
    <ol className="pj-kisah">
      {kisah.map((k, i) => (
        <li className="pj-pop" style={gaya({ '--d': Math.min(i, 5) })} key={`${k.tahun}-${i}`}>
          {k.tahun ? <time>{k.tahun}</time> : null}
          <h3>{k.judul}</h3>
          {k.teks ? <p>{k.teks}</p> : null}
        </li>
      ))}
    </ol>
  );
}
