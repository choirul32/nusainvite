/* eslint-disable @next/next/no-img-element */
import type { DataKisah } from '../popup-jawa/tipe';
import { KISAH, type KodeHewan, type Lis } from './aset';
import { Panel } from './bagian';
import { Tenunan } from './pulau';

const RUPA: [Lis, number[], KodeHewan][] = [['merah', [2, 13, 9, 3, 8, 17], 'rubah'], ['malam', [6, 1, 17, 12, 15, 5], 'robin'], ['lumut', [10, 15, 11, 0, 7, 16], 'landak'], ['mustar', [14, 9, 0, 6, 1, 4], 'kelinci']];
/** Tiap momen satu panel cerita yang ditenun saat tamu sampai di sana. */
export default function Kisah({ kisah }: { kisah: DataKisah[] }) {
  return (
    <ol className="pb-kisah">
      {kisah.map((k, i) => {
        const g = KISAH[i % KISAH.length];
        const [b, t, h] = RUPA[i % RUPA.length];
        return (
          <li key={i}>
            <Panel bingkai={b} semak={t} hewan={h} kiri={i % 2 === 1}>
              <Tenunan ke={i} kelas="pb-cerita"><img src={g.src} alt="" width={g.w} height={g.h} loading="lazy" draggable={false} /></Tenunan>
              {k.tahun ? <p className="pb-tahun">{k.tahun}</p> : null}<h3>{k.judul}</h3>{k.teks ? <p>{k.teks}</p> : null}
            </Panel>
          </li>
        );
      })}
    </ol>
  );
}
