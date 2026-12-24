'use client';

import { useEffect, useRef, useState } from 'react';
import IsianUcapan, { BacaDoa } from '../adat/isian-ucapan';
import { useUcapan } from '../adat/pakai-ucapan';
import { getar, kurangiGerak } from '../popup-jawa/gerak';
import type { DataUcapan } from '../popup-jawa/tipe';
import { letak, tik } from './bunyi';
import { Kertas } from './panel';
import { BIDANG, MUAT, Pohon, potong } from './pohon';

/** Tiap doa mewarnai satu bidang lukisan pohon; bidang tanpa doa masih berupa sketsa. */
export default function Ucapan({ d }: { d: DataUcapan }) {
  const el = useRef<HTMLDivElement>(null);
  const kanvas = useRef<HTMLCanvasElement>(null);
  const pohon = useRef<Pohon | null>(null);
  const [halaman, setHalaman] = useState(0);
  const u = useUcapan(d, 'Terima kasih. Doa Anda mewarnai satu bidang di pohon kami.', () => {
    setHalaman(0); setTimeout(() => pohon.current?.terbang(), 60); letak(6); getar([8, 40, 14]);
    el.current?.scrollIntoView({ behavior: kurangiGerak() ? 'auto' : 'smooth', block: 'center' });
  });
  const semua = u.semua.length;
  const banyak = Math.max(1, Math.ceil(semua / MUAT));
  const h = halaman % banyak;
  const tampil = u.semua.slice(h * MUAT, (h + 1) * MUAT);
  const aktif = (u.aktif && tampil.some((x) => x.id === u.aktif?.id) ? u.aktif.id : tampil[0]?.id) ?? '';
  const jumlah = tampil.length;
  const ke = tampil.findIndex((x) => x.id === aktif);

  useEffect(() => {
    if (!kanvas.current) return;
    const p = new Pohon(kanvas.current);
    pohon.current = p;
    return () => { p.lepas(); pohon.current = null; };
  }, []);
  /* Doa paling lama di halaman ini menempati bidang pertama, jadi tempatnya tetap saat ada doa baru. */
  useEffect(() => { pohon.current?.atur(jumlah, ke < 0 ? -1 : jumlah - 1 - ke); }, [jumlah, ke]);

  const baca = (id: string, i: number) => { u.setPilih(id); tik(i); getar(6); };
  const ganti = () => { const x = u.semua[((h + 1) % banyak) * MUAT]; setHalaman(h + 1); if (x) baca(x.id, 5); };
  return (
    <>
      <div ref={el} className="tk-pohon tm-tanpa-ketuk">
        <canvas ref={kanvas} aria-hidden="true" />
        {tampil.map((x, i) => <button key={x.id} type="button" tabIndex={-1} aria-hidden="true" style={{ clipPath: potong(BIDANG[jumlah - 1 - i].p) }} onClick={() => baca(x.id, i)} />)}
      </div>
      <Kertas benih={33} isi={['arsir', 'liku']} kelas="tk-surat"><BacaDoa u={{ ...u, aktif: u.semua.find((x) => x.id === aktif) ?? null }} /></Kertas>
      {tampil.length > 1 ? (
        <ul className="tk-daftar">
          {tampil.map((x, i) => <li key={x.id}><button type="button" aria-pressed={x.id === aktif} onClick={() => baca(x.id, i)}><i aria-hidden="true" className={`tk-m${(semua - 1 - (h * MUAT + i)) % 6}`} /><span>{x.nama}</span></button></li>)}
        </ul>
      ) : null}
      {banyak > 1 ? <div className="ad-baris tk-tengahkan"><button className="ad-tombol" type="button" onClick={ganti}>Doa berikutnya ({h + 1} dari {banyak})</button></div> : null}
      <Kertas benih={36} isi={['papan', 'segi']} kelas="tk-formulir"><IsianUcapan u={u} tombol="Warnai satu bidang" /></Kertas>
    </>
  );
}
