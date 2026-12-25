import type { DataKisah } from '../popup-jawa/tipe';
import { KISAH, type NamaTangkai } from './aset';
import Kartu from './kartu';
import { Nyala } from './pulau';

const TERSELIP: NamaTangkai[] = ['gandum', 'pakis', 'renda', 'popi'];
/** Tiap momen satu halaman jurnal: gambar dari kelopak, tanggal tulisan tangan, dan ceritanya di kertas bergaris. */
export default function Kisah({ kisah }: { kisah: DataKisah[] }) {
  return (
    <ol className="hb-kisah">
      {kisah.map((k, i) => {
        const g = KISAH[i % KISAH.length]; const t = TERSELIP[i % 4];
        return <li key={i}><Kartu pasang={i % 2 ? 'klip' : 'pita'} kelas="hb-jurnal" tangkai={i % 2 ? [t, null] : [null, t]}><Nyala biasa={g.n} cahaya={g.c} ke={i} />{k.tahun ? <p className="hb-tahun">{k.tahun}</p> : null}<h3>{k.judul}</h3>{k.teks ? <p>{k.teks}</p> : null}</Kartu></li>;
      })}
    </ol>
  );
}
