'use client';

import { useEffect, useRef, useState } from 'react';
import type { DataSampul } from '../popup-jawa/tipe';
import { getar, skalaWaktu } from '../popup-jawa/gerak';
import { siapkanBunyi, suaraKertas } from '../popup-jawa/bunyi';
import { suaraGunting } from './bunyi';
import { kelasNama } from './rangkai';

/* Pembuka: dua lembar kertas bungkus menyilang menutup layar, daun di sampul mengintip dari
   lehernya. Label digunting, lalu kertas terbuka ke kiri dan kanan. `onBuka` dipanggil di dalam
   ketukan tamu (syarat musik boleh berbunyi); `onLepas` saat pembuka sudah hilang. */

type Props = { d: DataSampul; onBuka: () => void; onLepas: () => void };

export default function Pintu({ d, onBuka, onLepas }: Props) {
  const [fase, setFase] = useState<'diam' | 'gunting' | 'buka' | 'hilang'>('diam');
  const timer = useRef<ReturnType<typeof setTimeout>[]>([]);

  useEffect(() => {
    const daftar = timer.current;
    return () => daftar.forEach(clearTimeout);
  }, []);

  const buka = () => {
    if (fase !== 'diam') return;
    siapkanBunyi();
    onBuka();
    suaraGunting();
    getar(20);
    setFase('gunting');
    const nanti = (ms: number, fn: () => void) => { timer.current.push(setTimeout(fn, ms * skalaWaktu())); };
    nanti(420, () => { setFase('buka'); suaraKertas(); });
    nanti(1500, () => { setFase('hilang'); onLepas(); });
  };

  if (fase === 'hilang') return null;
  return (
    <section className={`bk-pintu bk-pintu-${fase}`} aria-label="Pembuka undangan">
      <div className="bk-lipat bk-lipat-kiri"><i /></div>
      <div className="bk-lipat bk-lipat-kanan"><i /></div>
      <div className="bk-label-pintu">
        <span>Untuk</span>
        <strong className={kelasNama(d.tamu)}>{d.tamu}</strong>
        <span>dari {d.nama1} &amp; {d.nama2}</span>
        <button className="bk-tombol bk-utama" type="button" onClick={buka} disabled={fase !== 'diam'}>Buka bungkusnya</button>
      </div>
    </section>
  );
}
