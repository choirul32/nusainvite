'use client';
/* eslint-disable @next/next/no-img-element */

import { useEffect, useRef, useState, type CSSProperties } from 'react';
import KadoDasar from '../adat/kado';
import { getar, kurangiGerak } from '../popup-jawa/gerak';
import type { DataKado } from '../popup-jawa/tipe';
import { BUNGA, CAPIT, MESIN, NAMA_BUNGA } from './aset';
import { derek, ding, kejutan, klik, tumpul } from './bunyi';
import Kejar from './kejar';
import { sembur } from './sembur';

/* Mesin capit: capit digeser lalu diturunkan ke tumpukan bunga. Bunga yang terangkat masuk ke buket
   untuk mempelai. Rekening dan alamat selalu terlihat di bawahnya. */
/** [kiri %, bawah %, jenis bunga] */
const TUMPUK = [[12, 3, 0], [27, 0, 1], [43, 4, 2], [59, 0, 3], [74, 3, 4], [89, 1, 5], [20, 16, 3], [36, 18, 4], [52, 17, 0], [68, 18, 1], [82, 16, 2]];
type Tahap = 'siap' | 'turun' | 'jepit' | 'naik' | 'antar' | 'lepas';
const tunggu = (ms: number) => new Promise((r) => setTimeout(r, kurangiGerak() ? 0 : ms));

export default function Kado({ d }: { d: DataKado }) {
  const mesin = useRef<HTMLDivElement>(null);
  const hidup = useRef(true);
  const [x, setX] = useState(50);
  const [tahap, setTahap] = useState<Tahap>('siap');
  const [bawa, setBawa] = useState<number | null>(null);
  const [ambil, setAmbil] = useState<number[]>([]);
  useEffect(() => { hidup.current = true; return () => { hidup.current = false; }; }, []);
  const siap = tahap === 'siap';
  const geser = (n: number) => { setX((v) => Math.max(10, Math.min(90, v + n))); tumpul(); };
  const jatuhkan = async () => {
    /* Bunga di lapisan atas didahulukan supaya capit tidak menembus tumpukan. */
    const sisa = TUMPUK.map((b, i) => ({ i, j: Math.abs(b[0] - x) - b[1] * 0.6 })).filter((b) => !ambil.includes(b.i)).sort((a, b) => a.j - b.j);
    if (!siap || !sisa.length) return;
    const { i } = sisa[0];
    const langkah = async (t: Tahap, ms: number, apa: () => void) => { if (!hidup.current) return; setTahap(t); apa(); await tunggu(ms); };
    klik();
    await langkah('turun', 950, () => { setX(TUMPUK[i][0]); derek(false); });
    await langkah('jepit', 380, () => { setBawa(i); getar(12); });
    await langkah('naik', 900, () => derek(true));
    await langkah('antar', 800, () => setX(10));
    await langkah('lepas', 620, () => { setBawa(null); setAmbil((a) => [...a, i]); ding(3); });
    if (!hidup.current) return;
    kejutan(); sembur(mesin.current, 49, 90, 15, 120);
    setTahap('siap'); setX(50);
  };
  const terakhir = ambil[ambil.length - 1];
  const habis = ambil.length === TUMPUK.length;
  const bunga = (i: number) => BUNGA[TUMPUK[i][2]].src;
  return (
    <>
      <div ref={mesin} className={`pm-mesin pm-${tahap}`} style={{ '--x': `${x}%` } as CSSProperties}>
        <img src={MESIN.src} alt="" width={MESIN.w} height={MESIN.h} loading="lazy" draggable={false} />
        <p>Buket pengantin</p>
        <div className="pm-kaca" aria-hidden="true">
          {TUMPUK.map(([a, b], i) => <img key={i} className="pm-isi" hidden={ambil.includes(i) || bawa === i} style={{ left: `${a}%`, bottom: `${b}%`, rotate: `${i * 47}deg` }} src={bunga(i)} alt="" loading="lazy" draggable={false} />)}
          <span className="pm-capit"><i /><img src={CAPIT[siap || tahap === 'turun' || tahap === 'lepas' ? 0 : 1].src} alt="" draggable={false} />{bawa === null ? null : <img className="pm-bawa" src={bunga(bawa)} alt="" draggable={false} />}</span>
        </div>
        <Kejar sudut={6} jarak={13} kelas="pm-kejar-kaca" />
      </div>
      <div className="ad-baris pm-tengahkan">
        <button className="ad-tombol" type="button" aria-label="Geser capit ke kiri" disabled={!siap} onClick={() => geser(-13)}>Kiri</button>
        <button className="ad-tombol ad-utama" type="button" disabled={!siap || habis} onClick={() => { void jatuhkan(); }}>Turunkan capit</button>
        <button className="ad-tombol" type="button" aria-label="Geser capit ke kanan" disabled={!siap} onClick={() => geser(13)}>Kanan</button>
      </div>
      <p className="tm-ket" role="status">{habis ? 'Buketnya penuh. Terima kasih sudah merangkainya.' : terakhir === undefined ? 'Ambilkan setangkai bunga untuk buket mempelai.' : `${NAMA_BUNGA[TUMPUK[terakhir][2]]} masuk ke buket mempelai.`}</p>
      {ambil.length ? <div className="pm-buket" aria-hidden="true">{ambil.map((i, k) => <img key={i} src={bunga(i)} alt="" style={{ '--k': k - (ambil.length - 1) / 2 } as CSSProperties} draggable={false} />)}</div> : null}
      <KadoDasar d={d} saatSalin={() => { ding(5); sembur(mesin.current, 50, 40, 14, 130); }} />
    </>
  );
}
