'use client';
/* eslint-disable @next/next/no-img-element */

import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { usePembuka } from '../adat/akar';
import HujanBunga, { type KendaliHujan } from '../adat/hujan-bunga';
import { getar } from '../popup-jawa/gerak';
import type { DataSampul } from '../popup-jawa/tipe';
import { JAGA, JAWABAN, PANTUN_JAWARA, PINTU, SERPIH, SILAKAN } from './aset';
import { bunyiRebana, laguBuka } from './bunyi';
import Petasan, { BANYAK } from './petasan';

/* Pembuka: jawara menjaga pintu dan melempar pantun. Balasan mana pun diterima; petasan renceng
   meledak dari bawah ke atas, pintu terbuka, dan tamu masuk. */

/** Milidetik rentetan petasan; sama dengan --t-dor dan jaraknya di gerak.css. */
const DOR = 800;
const JARAK = 95;

export default function Pintu({ d }: { d: DataSampul }) {
  const { fase, singkat, mulai } = usePembuka();
  const [jawab, setJawab] = useState<number | null>(null);
  const serpihan = useRef<KendaliHujan>(null);

  useEffect(() => {
    if (fase !== 'main' || singkat) return;
    const [l, t] = [window.innerWidth, window.innerHeight];
    const jam = Array.from({ length: BANYAK }, (_, i) => setTimeout(() => {
      const y = t * (0.7 - (i / BANYAK) * 0.56);
      serpihan.current?.ledak(l * 0.075, y, 6, 330, -0.5);
      serpihan.current?.ledak(l * 0.925, y, 6, 330, Math.PI + 0.5);
      if (i % 4 === 0) getar(14);
    }, DOR + i * JARAK));
    return () => jam.forEach(clearTimeout);
  }, [fase, singkat]);

  const balas = (i: number) => {
    if (jawab !== null) return;
    setJawab(i);
    bunyiRebana();
    laguBuka([DOR / 1000, (DOR + BANYAK * JARAK) / 1000]);
    mulai();
  };

  return (
    <div className="pp-pintu">
      <div className="pp-fasad" aria-hidden="true">
        <i className="pp-dinding pp-dinding-atas" /><i className="pp-dinding pp-dinding-kiri" />
        <div className="pp-ambang">
          {[1, 2].map((n) => <i key={n}><img src={PINTU.src} alt="" width={PINTU.w} height={PINTU.h} draggable={false} /></i>)}
        </div>
        <i className="pp-dinding pp-dinding-kanan" /><i className="pp-lantai" />
      </div>
      <Petasan kelas="pp-renceng-kiri" /><Petasan kelas="pp-renceng-kanan" />
      <div className="pp-jawara" aria-hidden="true">
        <img className="pp-jaga" src={JAGA.src} alt="" width={JAGA.w} height={JAGA.h} draggable={false} />
        <img className="pp-silakan" src={SILAKAN.src} alt="" width={SILAKAN.w} height={SILAKAN.h} draggable={false} />
      </div>
      <HujanBunga ref={serpihan} butir={SERPIH} jumlah={0} turun={[150, 230]} mulai="manual" />
      <p className="pp-kepada"><span>Kepada Yth.</span> <strong className={d.tamu.length > 22 ? 'pp-panjang' : undefined}>{d.tamu}</strong></p>
      <div className="pp-balon" role="status">
        {jawab === null ? (
          <>
            <b>Eit, tunggu dulu!</b>
            {PANTUN_JAWARA.map((b, i) => <span key={b} style={{ '--i': i } as CSSProperties}>{b}</span>)}
          </>
        ) : <><b>Nah, pas!</b><span>Silakan masuk, {d.tamu}.</span></>}
      </div>
      <div className="pp-pilihan">
        <p>Pilih balasan pantunnya</p>
        {JAWABAN.map((j, i) => (
          <button key={j.isi} type="button" disabled={jawab !== null} aria-pressed={jawab === i} onClick={() => balas(i)}>{j.sampiran}<br />{j.isi}</button>
        ))}
      </div>
    </div>
  );
}
