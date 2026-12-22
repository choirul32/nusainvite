'use client';

import { useEffect, useRef, useState, type PointerEvent } from 'react';
import type { DataSampul } from './tipe';
import { getar, skalaWaktu } from './gerak';
import { desis, siapkanBunyi, suaraKertas, suaraSegel } from './bunyi';

/* Amplop pembuka: "Kepada Yth. <nama tamu>", segel lilin (ketuk atau tarik ke bawah) dan tombol
   "Buka undangan" cadangan. Urutan: segel pecah, tutup flip 3D, kartu naik, sampul memudar.
   `onSelesai` dipanggil saat sampul mulai memudar (diorama dan suara mulai); `onLepas` saat
   sampul sudah tersembunyi. Semua jeda diperpendek bila tamu meminta gerak dikurangi. */

type Fase = 'diam' | 'pecah' | 'buka' | 'naik' | 'pergi';
const URUT: Fase[] = ['diam', 'pecah', 'buka', 'naik', 'pergi'];
const sejak = (f: Fase, tolok: Fase) => URUT.indexOf(f) >= URUT.indexOf(tolok);

type Props = { d: DataSampul; onBuka: () => void; onSelesai: () => void; onLepas: () => void };

export default function Sampul({ d, onBuka, onSelesai, onLepas }: Props) {
  const [fase, setFase] = useState<Fase>('diam');
  const [hilang, setHilang] = useState(false);
  const mulai = useRef(false);
  const tarikY = useRef<number | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>[]>([]);

  useEffect(() => {
    const daftar = timer.current;
    return () => daftar.forEach(clearTimeout);
  }, []);

  const jadwal = (ms: number, fn: () => void) => { timer.current.push(setTimeout(fn, ms * skalaWaktu())); };

  const buka = () => {
    if (mulai.current) return;
    mulai.current = true;
    siapkanBunyi();
    onBuka();
    setFase('pecah');
    suaraSegel(); getar(25);
    jadwal(380, () => { setFase('buka'); suaraKertas(); });
    jadwal(1050, () => { setFase('naik'); desis(0.5, 3200, 0.12); });
    jadwal(2000, () => { setFase('pergi'); onSelesai(); });
    jadwal(2900, () => { setHilang(true); onLepas(); });
  };

  const turun = (e: PointerEvent<HTMLButtonElement>) => {
    tarikY.current = e.clientY;
    try { e.currentTarget.setPointerCapture(e.pointerId); } catch { /* peramban lama */ }
  };
  const geser = (e: PointerEvent<HTMLButtonElement>) => {
    if (tarikY.current !== null && e.clientY - tarikY.current > 30) { tarikY.current = null; buka(); }
  };

  if (hilang) return null;
  return (
    <section className={`pj-sampul${fase === 'pergi' ? ' pj-pergi' : ''}`} aria-label="Sampul undangan">
      <div className="pj-sampul-isi">
        <p className="pj-kepada">Kepada Yth. Bapak/Ibu/Saudara/i<strong>{d.tamu}</strong></p>
        <div className={`pj-amplop${sejak(fase, 'buka') ? ' pj-buka' : ''}${sejak(fase, 'naik') ? ' pj-naik' : ''}`}>
          <div className="pj-a-dalam" />
          <div className="pj-kartu-sampul" aria-hidden="true">
            <small>{d.tagline}</small><b>{d.nama1} &amp; {d.nama2}</b><span>{d.tanggal}</span>
          </div>
          <div className="pj-a-saku" />
          <div className="pj-a-tutup" />
          <button
            className={`pj-segel${fase === 'diam' ? '' : ' pj-pecah'}`} type="button" aria-label="Buka undangan (pecahkan segel)"
            onClick={buka} onPointerDown={turun} onPointerMove={geser} onPointerUp={() => { tarikY.current = null; }}
            onPointerCancel={() => { tarikY.current = null; }}
          >
            <span className="pj-belah pj-kiri"><svg viewBox="0 0 100 100"><use href="#pj-s-segel" /></svg></span>
            <span className="pj-belah pj-kanan"><svg viewBox="0 0 100 100"><use href="#pj-s-segel" /></svg></span>
          </button>
        </div>
        <p className="pj-petunjuk" style={fase === 'diam' ? undefined : { opacity: 0 }}>Ketuk atau tarik segel lilin untuk membuka</p>
        <button className="pj-btn-buka" type="button" disabled={fase !== 'diam'} style={fase === 'diam' ? undefined : { opacity: 0 }} onClick={buka}>
          Buka undangan
        </button>
      </div>
    </section>
  );
}
