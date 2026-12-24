'use client';
/* eslint-disable @next/next/no-img-element */

import { useCallback, useEffect, useRef, useState, type PointerEvent } from 'react';
import { usePembuka } from '../adat/akar';
import { sembur } from '../laris/sembur';
import Tokoh from '../laris/tokoh';
import { getar, kurangiGerak } from '../popup-jawa/gerak';
import type { DataSampul } from '../popup-jawa/tipe';
import { GEDUNG, PETUGAS, SEMBUR, TIRAI } from './aset';
import { fanfar, hitung, kibas, lepas as bunyiLepas, peluit, robek, suara, tirai } from './bunyi';
import Trailer, { type FotoTrailer } from './trailer';

/* Pembuka: karcis disobek menyusuri perforasinya, lampu gedung padam, tirai membuka, hitungan 3-2-1, lalu
   trailer kalian diputar dan berakhir di poster. Sobekan tidak pernah menutup lagi; boleh dicicil. */
const PUTUS = 0.86;
/** Detik tiap bunyi pembuka penuh; sama dengan jadwal di pintu.css. */
const JADWAL: [number, () => void][] = [[0.5, tirai], [2.05, () => hitung(3)], [2.8, () => hitung(2)], [3.55, () => hitung(1)], ...[0, 1, 2, 3, 4].map((i): [number, () => void] => [4.3 + i * 1.05, () => kibas(i)]), [9.45, fanfar]];

export default function Pintu({ d, foto }: { d: DataSampul; foto: FotoTrailer }) {
  const { fase, singkat, mulai } = usePembuka();
  const kotak = useRef<HTMLDivElement>(null);
  const karcis = useRef<HTMLDivElement>(null);
  const m = useRef({ s: 0, arah: 0, jari: null as number | null, awal: 0, usai: false, detak: 0, jam: [] as ReturnType<typeof setTimeout>[] });
  /* Foto trailer menyusul setelah karcisnya bisa disobek, supaya tidak berebut jaringan. */
  const [siap, setSiap] = useState(false);
  useEffect(() => { const t = setTimeout(() => setSiap(true), 900); const q = m.current; return () => { clearTimeout(t); q.jam.forEach(clearTimeout); }; }, []);
  useEffect(() => {
    if (fase !== 'main') return;
    const q = m.current;
    q.jam = (singkat ? JADWAL.slice(0, 1) : JADWAL).map(([t, bunyi]) => setTimeout(bunyi, t * 1000));
    return () => q.jam.forEach(clearTimeout);
  }, [fase, singkat]);

  const pasang = (s: number) => {
    const q = m.current;
    q.s = s;
    kotak.current?.style.setProperty('--s', s.toFixed(3));
    const k = Math.floor(s * 22);
    if (k !== q.detak) { q.detak = k; robek(k); getar(4); }
  };
  const putus = useCallback(() => {
    const q = m.current;
    if (q.usai) return;
    q.usai = true; q.jari = null;
    bunyiLepas(); getar([12, 30, 20]);
    sembur(karcis.current, SEMBUR, { x: 50, y: 68, n: 16, jauh: 150 });
    setSiap(true);
    mulai();
  }, [mulai]);

  const tekan = (e: PointerEvent<HTMLDivElement>) => {
    if (fase !== 'diam' || (e.target as Element).closest('button')) return;
    const q = m.current;
    q.jari = e.clientX; q.awal = q.s;
    e.currentTarget.setPointerCapture(e.pointerId);
    e.currentTarget.classList.add('mp-disentuh');
  };
  const geser = (e: PointerEvent<HTMLDivElement>) => {
    const q = m.current;
    if (q.jari === null || q.usai) return;
    const x = e.clientX - q.jari;
    /* Arah sobekan mengikuti geseran pertama. */
    if (!q.arah && Math.abs(x) > 5) { q.arah = Math.sign(x); kotak.current?.style.setProperty('--arah', String(q.arah)); }
    const s = q.awal + (x * q.arah) / ((karcis.current?.offsetWidth ?? 340) * 0.8);
    if (s > q.s) pasang(Math.min(1, s));
    if (q.s >= PUTUS) putus();
  };
  const lepas = () => {
    const q = m.current;
    if (q.usai && q.jari === null) return;
    q.jari = null;
  };
  /* Peramban baru mengizinkan suara setelah jari diangkat. */
  const angkat = () => { const q = m.current; if (q.usai && !q.arah) return; if (q.usai) setTimeout(() => suara.langkah(4), 0); lepas(); };
  const sendiri = () => {
    if (kurangiGerak()) { mulai(); return; }
    const q = m.current;
    const t0 = performance.now();
    if (!q.arah) { q.arah = 1; kotak.current?.style.setProperty('--arah', '1'); }
    const a = q.s;
    const langkah = (t: number) => { const p = Math.min(1, (t - t0) / 520); if (q.usai) return; pasang(Math.max(q.s, a + (1 - a) * p)); if (p < 1) requestAnimationFrame(langkah); else putus(); };
    requestAnimationFrame(langkah);
  };

  return (
    <div ref={kotak} className="tm-pintu mp-pintu" onPointerDown={tekan} onPointerMove={geser} onPointerUp={angkat} onPointerCancel={lepas}>
      <div className="mp-ruang" aria-hidden="true">
        <i className="mp-samping" />
        <div className="mp-gedung">
          <div className="mp-layar"><i className="mp-putih" />{[0, 1].map((i) => <img key={i} src={TIRAI.src} alt="" width={TIRAI.w} height={TIRAI.h} draggable={false} />)}</div>
          <img src={GEDUNG.src} alt="" width={GEDUNG.w} height={GEDUNG.h} draggable={false} fetchPriority="high" />
        </div>
        <i className="mp-sorot" /><i className="mp-sorot" />
        <i className="mp-padam" />
      </div>
      {siap && !singkat ? <Trailer d={d} foto={foto} /> : null}
      <div ref={karcis} className="mp-karcis">
        <Tokoh g={PETUGAS} nama="petugas bioskop" kelas={`mp-petugas${fase === 'main' ? ' lr-aksi' : ''}`} bunyi={peluit} />
        <div className="mp-lembar">
          <div className="tm-sapa">
            <p>Kepada Yth.</p>
            <strong className={d.tamu.length > 22 ? 'tm-panjang' : undefined}>{d.tamu}</strong>
            <p>Sobek karcis ini menyusuri garisnya. Lampu gedung segera padam.</p>
            <button className="ad-tombol ad-utama" type="button" disabled={fase !== 'diam'} onClick={sendiri}>Sobekkan karcisnya</button>
          </div>
        </div>
        <svg className="mp-ajak" viewBox="0 0 64 24" aria-hidden="true"><path d="M2 12h52M42 3l12 9-12 9" fill="none" stroke="currentColor" strokeWidth="4" /></svg>
        <div className="mp-sobekan"><b>{d.nama1} &amp; {d.nama2}</b><span>{d.tanggal}</span></div>
      </div>
    </div>
  );
}
