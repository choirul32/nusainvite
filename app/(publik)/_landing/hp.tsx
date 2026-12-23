'use client';

import { useEffect, useRef, useState } from 'react';
import { layarHp } from './isi';

/* Mockup HP. Tanpa `alamat` ia menampilkan tiga cuplikan yang berganti pelan; dengan `alamat`
   undangan asli dimuat dalam iframe selebar HP sungguhan (375 px) lalu diskalakan ke bingkai. */

const LEBAR = 375;

type Props = { kode: string; judul: string; alamat?: string | null; utama?: boolean };

export default function Hp({ kode, judul, alamat = null, utama = false }: Props) {
  const layar = useRef<HTMLDivElement>(null);
  const [termuat, setTermuat] = useState<string | null>(null);

  useEffect(() => {
    const el = layar.current;
    if (!el || !alamat) return;
    const ukur = () => el.style.setProperty('--skala', String(el.clientWidth / LEBAR));
    ukur();
    const ro = new ResizeObserver(ukur);
    ro.observe(el);
    return () => ro.disconnect();
  }, [alamat]);

  return (
    <div className="jn-hp">
      <div className="jn-hp-layar" ref={layar}>
        {alamat ? (
          <>
            {termuat === alamat ? null : <p className="jn-muat" role="status">Memuat undangan…</p>}
            <iframe src={alamat} title={`Contoh undangan ${judul}`} allow="autoplay; fullscreen; gyroscope; accelerometer" onLoad={() => setTermuat(alamat)} />
          </>
        ) : (
          <div className="jn-cuplik">
            {layarHp(kode).map((src, i) => (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img key={src} src={src} alt={i === 0 ? `Undangan ${judul} di layar HP` : ''} width={420} height={874} loading={utama && i === 0 ? 'eager' : 'lazy'} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
