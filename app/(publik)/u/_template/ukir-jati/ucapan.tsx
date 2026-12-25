'use client';

import { useRef, useState, type CSSProperties } from 'react';
import IsianUcapan, { BacaDoa } from '../adat/isian-ucapan';
import { useUcapan } from '../adat/pakai-ucapan';
import { sembur } from '../laris/sembur';
import { getar, kurangiGerak } from '../popup-jawa/gerak';
import type { DataUcapan } from '../popup-jawa/tipe';
import { SEMBUR_SERPIH } from './aset';
import { DAHAN } from './bentuk';
import { denting, ketuk, petikan } from './bunyi';
import { Papan } from './papan';
import Relief from './relief';

const MUAT = DAHAN.length;

/** Pohon doa: tiap doa sehelai daun ukir bernama. Daun yang sedang dibaca bersepuh emas. */
export default function Ucapan({ d }: { d: DataUcapan }) {
  const pohon = useRef<HTMLDivElement>(null);
  const [halaman, setHalaman] = useState(0);
  const u = useUcapan(d, 'Terima kasih. Doa Anda sudah menjadi daun di pohon kami.', () => {
    setHalaman(0); [0, 1, 2, 3].forEach((i) => setTimeout(() => ketuk(i), i * 130)); setTimeout(() => denting(2), 620); getar([8, 40, 14]);
    pohon.current?.scrollIntoView({ behavior: kurangiGerak() ? 'auto' : 'smooth', block: 'center' });
    setTimeout(() => sembur(pohon.current, SEMBUR_SERPIH, { x: 34, y: 84, n: 14, jauh: 110 }), 260);
  });
  const banyak = Math.max(1, Math.ceil(u.semua.length / MUAT));
  const h = halaman % banyak;
  const tampil = u.semua.slice(h * MUAT, (h + 1) * MUAT);
  const ke = Math.max(0, tampil.findIndex((x) => x.id === u.aktif?.id));
  const baca = (id: string, i: number) => { u.setPilih(id); petikan(i); getar(6); };
  const ganti = () => { const x = u.semua[((h + 1) % banyak) * MUAT]; setHalaman(h + 1); if (x) baca(x.id, 2); };
  return (
    <>
      <div ref={pohon} className="uj-pohon tm-tanpa-ketuk">
        <Relief b={{ jenis: 'dahan', n: tampil.length, aktif: tampil.length ? ke : -1 }} />
        <ul>
          {tampil.map((x, i) => <li key={x.id} className={DAHAN[i].kiri ? undefined : 'uj-kanan'} style={{ '--y': DAHAN[i].y } as CSSProperties}><button type="button" aria-pressed={i === ke} aria-label={`Baca doa dari ${x.nama}`} onClick={() => baca(x.id, i)}><span>{x.nama}</span></button></li>)}
        </ul>
      </div>
      <Papan o={{ pita: 'sulur', kode: 'emas', rumpun: [], benih: 51, l: 20, rupa: { tanah: 'hijau' } }} kelas="uj-doa"><BacaDoa u={{ ...u, aktif: tampil[ke] ?? null }} /></Papan>
      {banyak > 1 ? <div className="ad-baris uj-tengahkan"><button className="ad-tombol" type="button" onClick={ganti}>Dahan berikutnya ({h + 1} dari {banyak})</button></div> : null}
      <Papan o={{ pita: 'patran', rumpun: [], benih: 52, l: 20 }}><IsianUcapan u={u} tombol="Tambahkan daun" /></Papan>
    </>
  );
}
