'use client';

import { useCallback, useEffect, useRef, useState, type PointerEvent as PE, type RefObject } from 'react';
import { getar, kurangiGerak } from '../popup-jawa/gerak';
import { suaraAir, suaraKuas } from './bunyi';
import { Kertas } from './kertas';
import { AMBANG, buatPetak, jariKuas, lintasanPenuh, porsi, sela, tandai, type Petak, type Titik } from './kuas';

/* Pembuka: tamu melukis sampulnya sendiri. Kertas bersketsa pensil menutup sampul; usapan jari
   menampakkannya, dan setelah AMBANG terusap sisanya terisi sendiri. Tombol melakukan hal yang sama
   untuk papan ketik, pembaca layar, dan tamu yang tidak ingin melukis.
   `onSentuh` dipanggil di dalam gestur tamu (syarat suara boleh berbunyi). */

type Props = { tamu: string; akar: RefObject<HTMLDivElement | null>; onSentuh: () => void; onLepas: () => void };

const titik = (e: PE): Titik => ({ x: e.clientX, y: e.clientY });

export default function Pintu({ tamu, akar, onSentuh, onLepas }: Props) {
  const [fase, setFase] = useState<'muat' | 'lukis' | 'penuh'>('muat');
  const [mulai, setMulai] = useState(false);
  const tutup = useRef<HTMLCanvasElement>(null);
  const basah = useRef<HTMLCanvasElement>(null);
  const kuas = useRef<HTMLDivElement>(null);
  const kertas = useRef<Kertas | null>(null);
  const petak = useRef<Petak>(buatPetak(1, 1));
  const akhir = useRef<Titik | null>(null);
  const jari = useRef(50);
  const sudah = useRef(false);
  const selesai = useRef(false);
  const bunyiTerakhir = useRef(0);
  const jam = useRef<ReturnType<typeof setTimeout>[]>([]);

  const usap = useCallback((t: Titik) => {
    if (kuas.current) kuas.current.style.translate = `${t.x}px ${t.y}px`;
    kertas.current?.teteskan(t, jari.current);
    tandai(petak.current, t, jari.current);
  }, []);

  useEffect(() => {
    let batal = false;
    const antre = jam.current;
    const sampul = akar.current?.querySelector<HTMLElement>('.ca-cover');
    const k = tutup.current && basah.current ? Kertas.buat(tutup.current, basah.current) : null;
    if (!k || !sampul) { onLepas(); return; }
    kertas.current = k;
    let lebar = 0;
    const gambar = () => {
      if (sudah.current && lebar === window.innerWidth) return; // bilah alamat naik-turun: biarkan
      lebar = window.innerWidth;
      petak.current = buatPetak(lebar, window.innerHeight);
      jari.current = jariKuas(lebar, window.innerHeight);
      k.gambar(sampul, lebar, window.innerHeight);
    };
    void k.siapkan(sampul).then(() => {
      if (batal) return;
      gambar();
      setFase('lukis');
      window.addEventListener('resize', gambar);
      if (kurangiGerak()) return;
      /* Sapuan contoh di pojok kiri atas, supaya tamu langsung paham. */
      for (let i = 0; i <= 16; i++) {
        antre.push(setTimeout(() => {
          if (sudah.current) return;
          const u = i / 16;
          usap({ x: lebar * (0.12 + 0.34 * u), y: window.innerHeight * (0.1 + 0.05 * Math.sin(u * 5)) + u * 26 });
        }, 700 + i * 38));
      }
    });
    return () => {
      batal = true;
      antre.forEach(clearTimeout);
      window.removeEventListener('resize', gambar);
      k.henti();
    };
  }, [akar, onLepas, usap]);

  const penuhi = useCallback(() => {
    if (selesai.current) return;
    selesai.current = true;
    sudah.current = true;
    setMulai(true);
    setFase('penuh');
    getar(20);
    const cepat = kurangiGerak();
    if (!cepat) {
      const semua = lintasanPenuh(window.innerWidth, window.innerHeight, jari.current);
      semua.forEach((t, i) => {
        jam.current.push(setTimeout(() => {
          if (i % 9 === 0) { kertas.current?.gantiWarna(); suaraKuas(); }
          usap(t);
        }, (i / semua.length) * 1500));
      });
    }
    jam.current.push(setTimeout(onLepas, cepat ? 250 : 2500));
  }, [onLepas, usap]);

  const turun = (e: PE<HTMLCanvasElement>) => {
    if (fase !== 'lukis' || akhir.current) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    onSentuh();
    if (!sudah.current) suaraAir();
    sudah.current = true;
    setMulai(true);
    kertas.current?.gantiWarna();
    akhir.current = titik(e);
    usap(akhir.current);
  };
  const gerak = (e: PE) => {
    if (!akhir.current || selesai.current) return;
    for (const t of sela(akhir.current, titik(e), jari.current * 0.35)) { usap(t); akhir.current = t; }
    if (e.timeStamp - bunyiTerakhir.current > 260) { bunyiTerakhir.current = e.timeStamp; suaraKuas(); }
    if (porsi(petak.current) >= AMBANG) penuhi();
  };
  const naik = () => {
    if (!akhir.current) return;
    akhir.current = null;
    onSentuh(); // di layar sentuh, izin suara baru berlaku saat jari diangkat
  };

  return (
    <section className={`ca-pintu ca-pintu-${fase}`} aria-label="Pembuka undangan">
      <canvas className="ca-kanvas-basah" ref={basah} aria-hidden />
      <canvas className="ca-kanvas" ref={tutup} aria-hidden onPointerDown={turun} onPointerMove={gerak} onPointerUp={naik} onPointerCancel={naik} />
      <div className="ca-kuas" ref={kuas} aria-hidden><i /></div>
      <div className={`ca-sapa${mulai ? ' ca-sapa-mulai' : ''}`}>
        <p className="ca-sapa-tamu">Untuk <strong>{tamu}</strong></p>
        <p>Undangan ini belum berwarna. Usap layar untuk melukisnya.</p>
        <button type="button" className="ca-tombol ca-tombol-utama" disabled={fase !== 'lukis'} onClick={() => { onSentuh(); suaraAir(); penuhi(); }}>
          Lukiskan untuk saya
        </button>
      </div>
    </section>
  );
}
