'use client';

import { useState } from 'react';
import { siapkanBunyi } from '../popup-jawa/bunyi';
import { getar, skalaWaktu } from '../popup-jawa/gerak';
import { suaraGantal } from './bunyi';
import { Gambar } from './gambar';

/* Dua gantal saling dilempar dan bertemu di tengah. Lemparan pertama berjalan saat bagian terlihat
   (CSS .pr-tampak); tombol mengulanginya dengan mengganti key supaya animasi mulai dari awal. */
export default function Panggih({ nama }: { nama: [string, string] }) {
  const [ke, setKe] = useState(0);
  const lempar = () => {
    siapkanBunyi();
    setKe((k) => k + 1);
    setTimeout(() => { suaraGantal(); getar(25); }, 620 * skalaWaktu());
  };
  return (
    <div className="pr-panggih">
      <div className="pr-lempar" key={ke} aria-hidden="true">
        <Gambar nama="gantal" kelas="pr-gantal pr-gantal-kiri" />
        <Gambar nama="gantal" kelas="pr-gantal pr-gantal-kanan" />
      </div>
      <div className="pr-pelempar"><b>{nama[0]}</b><b>{nama[1]}</b><button className="pr-tombol" type="button" onClick={lempar}>Lempar gantal</button></div>
    </div>
  );
}
