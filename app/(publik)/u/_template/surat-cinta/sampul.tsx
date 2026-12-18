'use client';

import { useEffect, useRef, useState, type CSSProperties } from 'react';
import Stiker, { type Potret } from './stiker';
import { desis, getar, siapkanBunyi, suaraKertas, suaraRetak } from './bunyi';
import { tunda } from './pakai-efek';
import { acak } from '../tiket-konser/format';

/* Sampul amplop: segel lilin diketuk -> retak jadi serpihan, tutup terbuka 3D, surat ditarik keluar,
   lalu sampul memudar. Stiker pengantin redup di balik amplop, terang dan menempel saat segel diketuk. */

export type DataSampul = {
  nama1: string;
  nama2: string;
  potret: [Potret, Potret];
  tamu: string;
  /** "Meja Melati · VIP"; null bila tamu tidak punya meja/kategori. */
  lencana: string | null;
  /** "14 · 02 · 2027"; '' bila tanggal tidak ada. */
  tanggal: string;
};

type Props = { d: DataSampul; onBuka: () => void; onSelesai: () => void };

const SERPIH = Array.from({ length: 12 }, (_, i) => {
  const sudut = acak(i, 1) * 6.28;
  const jarak = 40 + acak(i, 2) * 70;
  return {
    '--tx': `${(Math.cos(sudut) * jarak).toFixed(0)}px`,
    '--ty': `${(Math.sin(sudut) * jarak + 30).toFixed(0)}px`,
    '--tr': `${(acak(i, 3) * 540 - 270).toFixed(0)}deg`,
    transform: `scale(${(0.5 + acak(i, 4) * 0.8).toFixed(2)})`,
  } as CSSProperties;
});

export default function Sampul({ d, onBuka, onSelesai }: Props) {
  /* 0 tertutup, 1 retak, 2 tutup terbuka, 3 surat naik, 4 selesai (memudar), 5 disembunyikan. */
  const [fase, setFase] = useState(0);
  const goyang = useRef<HTMLDivElement>(null);
  const sudah = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout>[]>([]);
  const mulaiBuka = fase > 0;

  useEffect(() => {
    const daftar = timer.current;
    return () => daftar.forEach(clearTimeout);
  }, []);

  /* Amplop condong mengikuti mouse selama belum dibuka. */
  useEffect(() => {
    if (mulaiBuka) return;
    const gerak = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' || !goyang.current) return;
      const nx = (e.clientX / innerWidth - 0.5) * 2, ny = (e.clientY / innerHeight - 0.5) * 2;
      goyang.current.style.transform = `perspective(900px) rotateY(${(nx * 9).toFixed(1)}deg) rotateX(${(-ny * 7).toFixed(1)}deg)`;
    };
    window.addEventListener('pointermove', gerak, { passive: true });
    return () => window.removeEventListener('pointermove', gerak);
  }, [mulaiBuka]);

  const buka = () => {
    if (sudah.current) return;
    sudah.current = true;
    siapkanBunyi();
    onBuka();
    if (goyang.current) goyang.current.style.transform = '';
    setFase(1); suaraRetak(); getar(18);
    timer.current.push(
      tunda(380, () => { setFase(2); suaraKertas(); }),
      tunda(1050, () => { setFase(3); desis(0.6, 1800, 0.6, 0.12); }),
      tunda(1950, () => { setFase(4); onSelesai(); }),
      tunda(2900, () => setFase(5)),
    );
  };

  const kelas = [fase >= 1 && 'sc-retak', fase >= 2 && 'sc-buka', fase >= 3 && 'sc-naik', fase >= 4 && 'sc-selesai'].filter(Boolean).join(' ');

  return (
    <div id="sc-sampul" className={kelas} role="dialog" aria-label="Sampul undangan" hidden={fase >= 5}>
      <svg className="sc-ranting sc-kiri" viewBox="0 0 120 120" aria-hidden="true"><use href="#sc-cabang" /></svg>
      <svg className="sc-ranting sc-kanan" viewBox="0 0 120 120" aria-hidden="true"><use href="#sc-cabang" /></svg>

      <div className="sc-sampul-atas">
        <small>Undangan Pernikahan</small>
        <p>Sepucuk surat untukmu</p>
      </div>

      <div className="sc-stiker-sampul"><Stiker potret={d.potret} /></div>

      <div className="sc-amplop-goyang" ref={goyang}>
        <div className="sc-amplop">
          <div className="sc-amplop-belakang" />
          <div className="sc-surat-dalam" aria-hidden="true">
            <small>Undangan Pernikahan</small>
            <b>{d.nama1} &amp; {d.nama2}</b>
            {d.tanggal ? <span>{d.tanggal}</span> : null}
          </div>
          <svg className="sc-amplop-depan" viewBox="0 0 150 100" preserveAspectRatio="none" aria-hidden="true">
            <path d="M0 0 L72 54 L0 100Z" fill="#e3cfa9" />
            <path d="M150 0 L78 54 L150 100Z" fill="#e0cba3" />
            <path d="M0 100 L75 47 L150 100Z" fill="#ead9b8" />
          </svg>
          <div className="sc-tutup" aria-hidden="true"><i className="sc-luar" /><i className="sc-dalam" /></div>
          <button className="sc-segel" type="button" aria-label="Ketuk segel lilin untuk membuka surat" onClick={buka}>
            <span className="sc-belah sc-a"><svg viewBox="0 0 100 100"><use href="#sc-segel" /></svg></span>
            <span className="sc-belah sc-b"><svg viewBox="0 0 100 100"><use href="#sc-segel" /></svg></span>
            <span className="sc-kilau" />
            <span>{SERPIH.map((gaya, i) => <span key={i} className="sc-serpih" style={gaya} />)}</span>
          </button>
        </div>
      </div>

      <div className="sc-sampul-bawah">
        <span className="sc-kepada">Kepada Yth. Bapak/Ibu/Saudara/i</span>
        <span className="sc-nama-tamu">{d.tamu}</span>
        {d.lencana ? <span className="sc-lencana">{d.lencana}</span> : null}
        <button className="sc-tombol-buka" type="button" onClick={buka}>Buka Surat</button>
        <span className="sc-petunjuk">Ketuk segel lilin atau tombol di atas</span>
      </div>
    </div>
  );
}
