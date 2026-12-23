'use client';

import { useEffect, useRef, useState } from 'react';
import type { DataSampul } from '../popup-jawa/tipe';
import { getar, skalaWaktu } from '../popup-jawa/gerak';
import { siapkanBunyi } from '../popup-jawa/bunyi';
import { suaraJanur } from './bunyi';
import { kelasNama } from './prosesi';

/* Pembuka: tirai janur di pintu tarub. Diketuk, dua sisinya tersibak. `onBuka` dipanggil di dalam
   ketukan tamu (syarat musik boleh berbunyi); `onLepas` saat tirai sudah hilang. */

type Props = { d: DataSampul; onBuka: () => void; onLepas: () => void };

export default function Pintu({ d, onBuka, onLepas }: Props) {
  const [fase, setFase] = useState<'diam' | 'buka' | 'hilang'>('diam');
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);

  const buka = () => {
    if (fase !== 'diam') return;
    siapkanBunyi();
    onBuka();
    suaraJanur();
    getar(20);
    setFase('buka');
    timer.current = setTimeout(() => { setFase('hilang'); onLepas(); }, 1500 * skalaWaktu());
  };

  if (fase === 'hilang') return null;
  return (
    <section className={`pr-pintu pr-pintu-${fase}`} aria-label="Pembuka undangan">
      <div className="pr-tirai pr-tirai-kiri"><i /></div>
      <div className="pr-tirai pr-tirai-kanan"><i /></div>
      <div className="pr-sapa">
        <p>Sugeng rawuh</p>
        <strong className={kelasNama(d.tamu)}>{d.tamu}</strong>
        <p>Anda diundang ke pernikahan {d.nama1} &amp; {d.nama2}.</p>
        <button className="pr-tombol pr-utama" type="button" onClick={buka} disabled={fase !== 'diam'}>Sibak janurnya</button>
      </div>
    </section>
  );
}
