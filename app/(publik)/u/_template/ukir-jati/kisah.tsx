import type { DataKisah } from '../popup-jawa/tipe';
import { KISAH } from './aset';
import { Relief } from './pulau';

/** Tiap momen satu panel: garis pensilnya dulu, lalu reliefnya terpahat saat panel itu terlihat. */
export default function Kisah({ kisah }: { kisah: DataKisah[] }) {
  return (
    <ol className="uj-kisah">
      {kisah.map((k, i) => (
        <li key={i} className={i % 2 ? 'uj-kanan' : undefined}>
          <Relief kelas="uj-panel" pahat="lihat" b={{ jenis: 'kisah', benih: i + 1, gambar: `t-kisah-${KISAH[i % KISAH.length]}` }} />
          <div><p className="uj-tahun">{k.tahun}</p><h3>{k.judul}</h3><p>{k.teks}</p></div>
        </li>
      ))}
    </ol>
  );
}
