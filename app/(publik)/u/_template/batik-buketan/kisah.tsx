import type { DataKisah } from '../popup-jawa/tipe';
import { KISAH } from './aset';
import { Mori, type Pita } from './bagian';
import { Rembes } from './pulau';

const PITA: Pita[] = ['toska', 'pink', 'biru', 'hijau', 'kuning'];
/** Tiap momen satu gambar canting yang diwarnai saat tamu sampai di sana. */
export default function Kisah({ kisah }: { kisah: DataKisah[] }) {
  return (
    <ol className="bb-kisah">
      {kisah.map((k, i) => {
        const g = KISAH[i % KISAH.length];
        return <li key={i}><Mori pita={PITA[i % PITA.length]} tangkai={i % 2 ? [null, 3] : [2, null]}><Rembes malam={g.g} warna={g.k} ke={i} />{k.tahun ? <p className="bb-tahun">{k.tahun}</p> : null}<h3>{k.judul}</h3>{k.teks ? <p>{k.teks}</p> : null}</Mori></li>;
      })}
    </ol>
  );
}
