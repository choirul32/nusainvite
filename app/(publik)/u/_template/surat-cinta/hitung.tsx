'use client';

import { useEffect, useRef, useState } from 'react';
import { Kepala } from './umum';
import { pecahSisa } from './format';
import { kurangiGerak, usePantau } from './pakai-efek';
import { getar, suaraSobek } from './bunyi';

/* Kalender meja: lembar "hari ini" disobek lalu angka hitung mundur berganti dengan flip kertas.
   Waktu sekarang hanya dibaca di efek/timer (bukan saat render) supaya server dan klien sama. */

export type DataHitung = {
  targetIso: string;
  /** Waktu acuan server, untuk nilai awal sebelum timer klien berjalan. */
  sekarangIso: string;
  /** "Akad Nikah · Sabtu, 14.02.2027 · 08.00 WIB" */
  ket: string;
  nama: string;
};

const BULAN = ['JANUARI', 'FEBRUARI', 'MARET', 'APRIL', 'MEI', 'JUNI', 'JULI', 'AGUSTUS', 'SEPTEMBER', 'OKTOBER', 'NOVEMBER', 'DESEMBER'];
const HARI = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];

function Flip({ nilai, aktif, label }: { nilai: string; aktif: boolean; label: string }) {
  const [kini, setKini] = useState(nilai);
  const [daun, setDaun] = useState<{ lama: string; baru: string } | null>(null);
  if (nilai !== kini) {
    setKini(nilai);
    setDaun(aktif && !kurangiGerak() ? { lama: kini, baru: nilai } : null);
  }
  useEffect(() => {
    if (!daun) return;
    const t = setTimeout(() => setDaun(null), 640);
    return () => clearTimeout(t);
  }, [daun]);
  return (
    <div className="sc-flip">
      <div className="sc-kartu-flip">
        <span className="sc-atas"><b>{kini}</b></span>
        <span className="sc-bawah"><b>{daun ? daun.lama : kini}</b></span>
        {daun ? (
          <>
            <span key={`a${daun.baru}`} className="sc-daun-atas"><b>{daun.lama}</b></span>
            <span key={`b${daun.baru}`} className="sc-daun-bawah"><b>{daun.baru}</b></span>
          </>
        ) : null}
      </div>
      <small>{label}</small>
    </div>
  );
}

export default function Hitung({ d }: { d: DataHitung }) {
  const bagian = useRef<HTMLElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>[]>([]);
  const [sisa, setSisa] = useState(() => Math.max(0, new Date(d.targetIso).getTime() - new Date(d.sekarangIso).getTime()));
  const [terlihat, setTerlihat] = useState(false);
  const [hari, setHari] = useState<{ bulan: string; tgl: number; nama: string } | null>(null);
  const [lembar, setLembar] = useState<'diam' | 'goyang' | 'sobek' | 'pergi'>('diam');

  useEffect(() => {
    const target = new Date(d.targetIso).getTime();
    const tik = () => setSisa(Math.max(0, target - Date.now()));
    const t = setInterval(tik, 1000);
    const awal = setTimeout(() => {
      const kini = new Date();
      setHari({ bulan: BULAN[kini.getMonth()], tgl: kini.getDate(), nama: HARI[kini.getDay()] });
      tik();
    }, 0);
    const daftar = timer.current;
    return () => { clearInterval(t); clearTimeout(awal); daftar.forEach(clearTimeout); };
  }, [d.targetIso]);

  usePantau(bagian, () => {
    if (kurangiGerak()) { setLembar('pergi'); return; }
    timer.current.push(
      setTimeout(() => setLembar('goyang'), 500),
      setTimeout(() => { setLembar('sobek'); suaraSobek(); getar(12); }, 1300),
      setTimeout(() => setLembar('pergi'), 2700),
    );
  }, { ambang: 0.5 });
  usePantau(bagian, setTerlihat, { terus: true, ambang: 0 });

  const p = pecahSisa(sisa);
  return (
    <section className="sc-kertas sc-m-putar" style={{ ['--r' as string]: '-1.4deg' }} ref={bagian}>
      <div className="sc-isi sc-kalender">
        <div className="sc-spiral" aria-hidden="true">{Array.from({ length: 8 }, (_, i) => <i key={i} />)}</div>
        <Kepala label="Menuju Hari Bahagia" judul="Hitung Mundur" />
        <div className="sc-sobek-wrap">
          {hari && lembar !== 'pergi' ? (
            <div className={`sc-lembar-hari${lembar === 'goyang' ? ' sc-goyang' : ''}${lembar === 'sobek' ? ' sc-sobek' : ''}`} aria-hidden="true">
              <small>{hari.bulan}</small><b>{hari.tgl}</b><span>{hari.nama}</span><em>hari ini</em>
            </div>
          ) : null}
          <div className="sc-flip-deret" aria-hidden="true">
            <Flip nilai={p.hari} aktif={terlihat} label="Hari" />
            <Flip nilai={p.jam} aktif={terlihat} label="Jam" />
            <Flip nilai={p.menit} aktif={terlihat} label="Menit" />
            <Flip nilai={p.detik} aktif={terlihat} label="Detik" />
          </div>
          <p className="sc-sr">{`${Number(p.hari)} hari, ${Number(p.jam)} jam, ${Number(p.menit)} menit menuju ${d.nama}`}</p>
        </div>
        <p className="sc-ket-tanggal">{d.ket}</p>
      </div>
    </section>
  );
}
