'use client';

import { useEffect, useMemo, useRef, useState, type TouchEvent, type WheelEvent } from 'react';
import { getar, kurangiGerak } from '../popup-jawa/gerak';
import { JARAK, susunLapisan } from './adegan';
import { desir, siapkanBunyi } from './bunyi';
import type { KunciAdegan } from './data';
import IsiAdegan, { type DataLorong } from './isi-adegan';
import { arahLepas, buatKamera, gayaLapis, type Kamera } from './kamera';
import { tabur } from './kelopak';
import { Ikon } from './umum';

/* Lorong pembuka: satu usapan (atau roda, tombol panah, titik) menerbangkan kamera ke diorama
   berikutnya. Kamera berpegas: kecepatan jari terbawa dan sentuhan baru selalu bisa menyela. Lapisan
   mengikuti kemiringan HP atau posisi kursor; perangkat tanpa sensor (iPhone) bergoyang pelan sendiri. Dipasang selama pembuka tampil saja; "putar ulang" memasangnya lagi. */

const NAMA: Record<KunciAdegan, string> = { sampul: 'Sampul', ayat: 'Kutipan', mempelai: 'Mempelai', tanggal: 'Tanggal' };

/** Pengali jarak jari ke jarak kamera. */
const TARIK = 1.7;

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
  const awal = ulang ? -560 : -160;
  const akhir = d.adegan.length - 1;
  const lapisan = useMemo(() => susunLapisan(d.adegan), [d.adegan]);
  const akar = useRef<HTMLDivElement>(null);
  const dunia = useRef<HTMLDivElement>(null);
  const kamera = useRef<Kamera | null>(null);
  const seret = useRef<{ y0: number; z0: number; y: number; t: number; laju: number; gerak: boolean } | null>(null);
  const roda0 = useRef({ t: 0, dy: 0, kunci: 0 });
  const [ke, setKe] = useState(0);

  useEffect(() => {
    if (!dunia.current) return;
    const el = [...dunia.current.children] as HTMLElement[];
    const minim = kurangiGerak();
    const k = buatKamera(lapisan.map((l, i) => ({ el: el[i], z: l.z, jenis: l.jenis })), awal, minim);
    kamera.current = k;
    k.terbang(0);
    if (ulang) akar.current?.focus({ preventScroll: true });

    const sensor = window.DeviceOrientationEvent as (typeof DeviceOrientationEvent & { requestPermission?: unknown }) | undefined;
    const pakaiSensor = !minim && sensor && typeof sensor.requestPermission !== 'function';
    const miring = (e: DeviceOrientationEvent) => {
      if (e.gamma !== null && e.beta !== null) k.miring(e.gamma / 22, (e.beta - 50) / 22);
    };
    if (pakaiSensor) window.addEventListener('deviceorientation', miring);
    /* Goyang otomatis hanya di layar sentuh; berhenti sendiri begitu sensor mengirim data. */
    if (window.matchMedia('(hover: none)').matches) k.napas(true);
    return () => {
      if (pakaiSensor) window.removeEventListener('deviceorientation', miring);
      k.hentikan();
    };
  }, [lapisan, awal, ulang]);

  /* Mesin suara disiapkan saat senggang supaya sentuhan pertama tidak tersendat. */
  useEffect(() => {
    const t = setTimeout(siapkanBunyi, 700);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    if (keluar) kamera.current?.terbang(ke * JARAK + 900);
    // Hanya saat mulai keluar; `ke` tidak berubah lagi sesudahnya.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [keluar]);

  const pergi = (tujuan: number, laju?: number) => {
    const i = Math.min(akhir, Math.max(0, tujuan));
    if (keluar) return;
    kamera.current?.terbang(i * JARAK, laju);
    if (i === ke) return;
    setKe(i);
    desir();
    getar(8);
  };
  const maju = (laju?: number) => {
    onSentuh();
    if (ke === akhir) onMasuk(); else pergi(ke + 1, laju);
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

  /* Menggeser saat kamera terbang menangkapnya di tempat, lalu usapan berlanjut dari situ. */
  const pegang = (e: TouchEvent) => {
    if (e.touches.length !== 1 || keluar || !kamera.current) { seret.current = null; return; }
    const y = e.touches[0].clientY;
    seret.current = { y0: y, z0: kamera.current.posisi(), y, t: e.timeStamp, laju: 0, gerak: false };
  };
  const geser = (e: TouchEvent) => {
    const s = seret.current;
    if (!s) return;
    const y = e.touches[0].clientY;
    if (!s.gerak && Math.abs(y - s.y0) < 5) return;
    if (!s.gerak) { s.gerak = true; s.z0 = kamera.current!.posisi(); s.y0 = y; }
    const dt = Math.max(1, e.timeStamp - s.t);
    s.laju += (((s.y - y) / dt) * 1000 - s.laju) * Math.min(1, dt / 40);
    s.y = y; s.t = e.timeStamp;
    /* Makin jauh ditarik makin berat, jadi tidak ada batas yang terasa mentok. */
    const z = (s.y0 - y) * TARIK;
    const berat = (ke === 0 && z < 0) || (ke === akhir && z > 0) ? 130 : 620;
    kamera.current?.setel(s.z0 + berat * Math.tanh(z / berat));
  };
  const lepas = (e: TouchEvent) => {
    const s = seret.current;
    seret.current = null;
    if (!s?.gerak) return;
    const laju = e.timeStamp - s.t > 90 ? 0 : s.laju;
    const arah = e.type === 'touchcancel' ? 0 : arahLepas(s.y0 - s.y, laju);
    if (arah > 0) maju(laju * TARIK);
    else pergi(ke + arah, laju * TARIK);
  };
  /* Ekor inersia trackpad (jarak rapat dan makin kecil) tidak dihitung sebagai putaran baru. */
  const roda = (e: WheelEvent) => {
    const kini = performance.now();
    const r = roda0.current;
    const besar = Math.abs(e.deltaY);
    const ekor = kini - r.t < 120 && besar <= r.dy;
    r.t = kini; r.dy = besar;
    if (kini < r.kunci || ekor || besar < 6) return;
    r.kunci = kini + 380;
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
            if (l.jenis === 'kertas' || l.jenis === 'semak') return <div className={`dk-lapis${l.adegan === ke ? ' dk-hidup' : l.adegan < ke ? ' dk-lewat' : ''}`} key={l.id} style={gaya} aria-hidden="true" dangerouslySetInnerHTML={{ __html: l.html }} />;
            if (l.jenis === 'kabut') return <div className="dk-lapis" key={l.id} style={gaya} aria-hidden="true"><div className="dk-kabut" /></div>;
            return (
              <div className="dk-lapis" key={l.id} style={gaya}>
                <div className={`dk-isi${l.adegan === ke ? ' dk-datang' : ''}`}>
                  <IsiAdegan kunci={l.kunci} d={d} terakhir={l.adegan === akhir} onBuka={() => { if (akar.current) tabur(akar.current, 14); maju(); }} onMasuk={() => maju()} />
                </div>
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
        <button className={`dk-hud dk-lanjut${ke === 0 || ke === akhir ? ' dk-sembunyi' : ''}`} type="button" aria-label="Adegan berikutnya" onClick={() => maju()}>
          <Ikon id="naik" /><span>Usap ke atas</span>
        </button>
      </div>
    </div>
  );
}
