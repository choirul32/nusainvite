'use client';

import { useState } from 'react';
import Image from 'next/image';
import type { Kartu } from '../katalog';
import { useCoba } from './coba';
import { KELOMPOK, KELOMPOK_DESAIN, type Kelompok } from './isi';
import { tautanPesan } from './pesan';

/** Katalog semua template dengan saringan; gambar membuka undangan aslinya. */
export default function DaftarDesain({ daftar }: { daftar: Kartu[] }) {
  const { bukaLayar, bot } = useCoba();
  const [pilih, setPilih] = useState<Kelompok>('Semua');
  const tampil = daftar.filter((t) => pilih === 'Semua' || KELOMPOK_DESAIN[t.kode] === pilih);
  return (
    <>
      <div className="jn-saring" role="group" aria-label="Saring desain">
        {KELOMPOK.map((k) => <button key={k} type="button" aria-pressed={k === pilih} onClick={() => setPilih(k)}>{k}</button>)}
      </div>
      <ul className="jn-kartu">
        {tampil.map((t) => (
          <li key={t.kode}>
            <button className="jn-kartu-gambar" type="button" onClick={() => bukaLayar(t.kode, t.nama)} aria-label={`Coba undangan ${t.nama}`}>
              <Image src={t.gambar} alt="" width={480} height={640} sizes="(min-width: 1100px) 230px, (min-width: 700px) 30vw, 46vw" />
            </button>
            <h3>{t.nama}</h3>
            <p>{t.deskripsi}</p>
            <a href={tautanPesan(bot, t.kode)} target="_blank" rel="noopener noreferrer" aria-label={`Pesan desain ${t.nama}`}>Pesan desain ini</a>
          </li>
        ))}
      </ul>
    </>
  );
}
