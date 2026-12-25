/* eslint-disable @next/next/no-img-element */
import type { DataKisah } from '../popup-jawa/tipe';
import { KISAH } from './aset';
import type { Kode } from './motif';
import { Gulung } from './pulau';

const TUTUP: Kode[] = ['iris', 'bugenvil', 'klematis', 'cempaka', 'kenanga', 'peoni'];

/** Tiap tahun satu lapis kertas: gulungannya naik dan momennya terlihat di dinding lama. */
export default function Kisah({ kisah }: { kisah: DataKisah[] }) {
  return (
    <ol className="db-kisah">
      {kisah.map((k, i) => (
        <li key={i} className={i % 2 ? 'db-kanan' : undefined}>
          <Gulung kode={TUTUP[i % TUTUP.length]}>
            <div className="db-momen">
              <img src={KISAH[i % KISAH.length].src} alt="" width={KISAH[i % KISAH.length].w} height={KISAH[i % KISAH.length].h} loading="lazy" draggable={false} />
              <div>{k.tahun ? <p className="db-tahun">{k.tahun}</p> : null}<h3>{k.judul}</h3>{k.teks ? <p>{k.teks}</p> : null}</div>
            </div>
          </Gulung>
        </li>
      ))}
    </ol>
  );
}
