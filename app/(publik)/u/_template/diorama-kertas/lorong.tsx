'use client';

import { useEffect, useMemo, useRef, useState, type TouchEvent, type WheelEvent } from 'react';
import { getar, kurangiGerak } from '../popup-jawa/gerak';
import { JARAK, susunLapisan } from './adegan';
import { desir } from './bunyi';
import type { KunciAdegan } from './data';
import IsiAdegan, { type DataLorong } from './isi-adegan';
import { buatKamera, gayaLapis, type Kamera } from './kamera';
import { Ikon } from './umum';

/* Lorong pembuka: satu usapan (atau roda, tombol panah, titik) menerbangkan kamera ke diorama
   berikutnya. Lapisan mengikuti kemiringan HP yang tidak meminta izin sensor (iPhone dilewati) dan
   posisi kursor di desktop. Dipasang selama pembuka tampil saja; "putar ulang" memasangnya lagi. */

const NAMA: Record<KunciAdegan, string> = { sampul: 'Sampul', ayat: 'Kutipan', mempelai: 'Mempelai', tanggal: 'Tanggal', gerbang: 'Gerbang' };

type Props = {
  d: DataLorong;
  /** Lorong sedang memudar menuju halaman. */
  keluar: boolean;
  /** Dibuka lagi dari tombol penutup: kamera datang dari lebih jauh dan fokus pindah ke sampul. */
  ulang: boolean;
  onSentuh: () => void;
  onMasuk: () => void;
};

export default function Lorong({ d, keluar, ulang, onSentuh, onMasuk }: Props) {
  const awal = ulang ? -760 : -160;
  const akhir = d.adegan.length - 1;
  const lapisan = useMemo(() => susunLapisan(d.adegan), [d.adegan]);
  const akar = useRef<HTMLDivElement>(null);
  const dunia = useRef<HTMLDivElement>(null);
  const kamera = useRef<Kamera | null>(null);
  const seret = useRef<{ y: number; z: number } | null>(null);
  const kunciRoda = useRef(0);
  const [ke, setKe] = useState(0);

  useEffect(() => {
    if (!dunia.current) return;
    const el = [...dunia.current.children] as HTMLElement[];
    const minim = kurangiGerak();
    const k = buatKamera(lapisan.map((l, i) => ({ el: el[i], z: l.z, jenis: l.jenis })), awal, minim);
    kamera.current = k;
    k.terbang(0, ulang ? 1700 : 1300);
    if (ulang) akar.current?.focus({ preventScroll: true });

    const sensor = window.DeviceOrientationEvent as (typeof DeviceOrientationEvent & { requestPermission?: unknown }) | undefined;
    const pakaiSensor = !minim && sensor && typeof sensor.requestPermission !== 'function';
    const miring = (e: DeviceOrientationEvent) => {
      if (e.gamma !== null && e.beta !== null) k.miring(e.gamma / 22, (e.beta - 50) / 22);
    };
    if (pakaiSensor) window.addEventListener('deviceorientation', miring);
    return () => {
      if (pakaiSensor) window.removeEventListener('deviceorientation', miring);
      k.hentikan();
    };
  }, [lapisan, awal, ulang]);

  useEffect(() => {
    if (keluar) kamera.current?.terbang(ke * JARAK + 820, 1100);
    // Hanya saat mulai keluar; `ke` tidak berubah lagi sesudahnya.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [keluar]);

  const pergi = (tujuan: number) => {
    const i = Math.min(akhir, Math.max(0, tujuan));
    if (keluar || i === ke) return;
    kamera.current?.terbang(i * JARAK, Math.abs(i - ke) > 1 ? 1500 : 1150);
    setKe(i);
    desir();
    getar(8);
  };
  const maju = () => {
    onSentuh();
    if (ke === akhir) onMasuk(); else pergi(ke + 1);
  };

  /* Panah atas/bawah, PageUp/PageDown, dan spasi. Spasi di atas tombol tetap menekan tombolnya. */
  const aksi = useRef({ maju, mundur: () => pergi(ke - 1) });
  useEffect(() => { aksi.current = { maju, mundur: () => pergi(ke - 1) }; });
  useEffect(() => {
    const tekan = (e: KeyboardEvent) => {
      const arah = ['ArrowDown', 'PageDown', ' '].includes(e.key) ? 'maju' : ['ArrowUp', 'PageUp'].includes(e.key) ? 'mundur' : null;
      if (!arah || (e.key === ' ' && e.target instanceof HTMLButtonElement)) return;
      e.preventDefault();
      if (!e.repeat) aksi.current[arah]();
    };
    document.addEventListener('keydown', tekan);
    return () => document.removeEventListener('keydown', tekan);
  }, []);

  const pegang = (e: TouchEvent) => {
    seret.current = e.touches.length === 1 && !kamera.current?.bergerak() && !keluar ? { y: e.touches[0].clientY, z: 0 } : null;
  };
  const geser = (e: TouchEvent) => {
    const s = seret.current;
    if (!s) return;
    let z = (s.y - e.touches[0].clientY) * 1.25;
    if ((ke === 0 && z < 0) || (ke === akhir && z > 0)) z *= 0.3;
    s.z = Math.min(320, Math.max(-320, z));
    kamera.current?.setel(ke * JARAK + s.z);
  };
  const lepas = () => {
    const z = seret.current?.z ?? 0;
    seret.current = null;
    if (z > 70) maju();
    else if (z < -70 && ke > 0) pergi(ke - 1);
    else if (z !== 0) kamera.current?.terbang(ke * JARAK, 420);
  };
  const roda = (e: WheelEvent) => {
    const kini = performance.now();
    if (kini < kunciRoda.current || Math.abs(e.deltaY) < 6) return;
    kunciRoda.current = kini + 950;
    if (e.deltaY > 0) maju(); else pergi(ke - 1);
  };

  return (
    <div className={`dk-lorong${keluar ? ' dk-keluar' : ''}`} ref={akar} tabIndex={-1} role="region" aria-label="Pembuka undangan" inert={keluar}>
      <div
        className="dk-panggung" onTouchStart={pegang} onTouchMove={geser} onTouchEnd={lepas} onTouchCancel={lepas} onWheel={roda}
        onPointerMove={(e) => {
          if (e.pointerType !== 'mouse' || kurangiGerak()) return;
          const r = e.currentTarget.getBoundingClientRect();
          kamera.current?.miring(((e.clientX - r.left) / r.width - 0.5) * 2, ((e.clientY - r.top) / r.height - 0.5) * 2);
        }}
        onPointerLeave={(e) => { if (e.pointerType === 'mouse') kamera.current?.miring(0, 0); }}
      >
        <div className="dk-dunia" ref={dunia}>
          {lapisan.map((l) => {
            const gaya = gayaLapis(l.jenis, l.z + awal);
            if (l.jenis === 'kertas') return <div className="dk-lapis" key={l.id} style={gaya} aria-hidden="true" dangerouslySetInnerHTML={{ __html: l.html }} />;
            if (l.jenis === 'kabut') return <div className="dk-lapis" key={l.id} style={gaya} aria-hidden="true"><div className="dk-kabut" /></div>;
            return (
              <div className="dk-lapis" key={l.id} style={gaya}>
                <div className="dk-isi"><IsiAdegan kunci={l.kunci} d={d} onBuka={maju} onMasuk={maju} /></div>
              </div>
            );
          })}
        </div>
        <button className="dk-hud dk-lewati" type="button" onClick={() => { onSentuh(); onMasuk(); }}>Lewati</button>
        <nav className="dk-hud dk-titik-nav" aria-label="Adegan pembuka">
          {d.adegan.map((k, i) => (
            <button key={k} type="button" aria-label={`Adegan ${i + 1}: ${NAMA[k]}`} aria-current={i === ke ? 'step' : undefined} onClick={() => { onSentuh(); pergi(i); }} />
          ))}
        </nav>
        <button className={`dk-hud dk-lanjut${ke === 0 || ke === akhir ? ' dk-sembunyi' : ''}`} type="button" aria-label="Adegan berikutnya" onClick={maju}>
          <Ikon id="naik" /><span>Usap ke atas</span>
        </button>
      </div>
    </div>
  );
}
