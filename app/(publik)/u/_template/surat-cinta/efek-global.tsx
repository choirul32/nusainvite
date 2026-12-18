'use client';

import { useEffect, useRef } from 'react';
import { kurangiGerak } from './pakai-efek';

/* Lapisan efek halaman: meja kayu, vinyet, cahaya lilin yang mengikuti jari/mouse/gyro, dan kanvas
   kelopak mawar jatuh. Loop gambar hanya jalan selama ada yang bergerak, jumlah kelopak diturunkan
   otomatis bila fps jatuh, dan semua dimatikan bila tamu meminta gerak dikurangi. */

type Kelopak = {
  x: number; y: number; s: number; vy: number; fase: number; ayun: number;
  rot: number; vr: number; balik: number; vb: number; img: HTMLCanvasElement;
};
type Kendali = { atur: (terbuka: boolean) => void };

/** Dipanggil dari ketukan segel (gestur tamu): iOS meminta izin sensor gerak, peramban lain langsung aktif. */
export function mintaGyro(): void {
  if (kurangiGerak() || typeof DeviceOrientationEvent === 'undefined') return;
  const D = DeviceOrientationEvent as unknown as { requestPermission?: () => Promise<string> };
  const aktifkan = () => window.dispatchEvent(new Event('sc-gyro'));
  if (typeof D.requestPermission === 'function') {
    D.requestPermission().then((s) => { if (s === 'granted') aktifkan(); }).catch(() => { /* ditolak: cukup ikut jari */ });
  } else aktifkan();
}

function buatSprite(c1: string, c2: string): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = 28; c.height = 24;
  const g = c.getContext('2d');
  if (!g) return c;
  const gr = g.createRadialGradient(10, 9, 1, 14, 12, 15);
  gr.addColorStop(0, c1); gr.addColorStop(1, c2);
  g.fillStyle = gr;
  g.beginPath(); g.moveTo(14, 23);
  g.bezierCurveTo(2, 18, 0, 6, 7, 2); g.bezierCurveTo(10, 0, 13, 3, 14, 5);
  g.bezierCurveTo(15, 3, 18, 0, 21, 2); g.bezierCurveTo(28, 6, 26, 18, 14, 23);
  g.fill();
  return c;
}

export default function EfekGlobal({ terbuka }: { terbuka: boolean }) {
  const kanvasRef = useRef<HTMLCanvasElement>(null);
  const cahayaRef = useRef<HTMLDivElement>(null);
  const kendali = useRef<Kendali | null>(null);

  useEffect(() => {
    const kanvas = kanvasRef.current;
    const elCahaya = cahayaRef.current;
    const akar = kanvas?.closest<HTMLElement>('.sc-akar') ?? null;
    const k2d = kanvas?.getContext('2d') ?? null;
    if (!kanvas || !elCahaya || !akar || !k2d) return;

    const gerakMinim = kurangiGerak();
    const stikerKop = akar.querySelector<HTMLElement>('.sc-stiker-kop .sc-stiker');
    const lemah = (navigator.hardwareConcurrency || 4) <= 4 || ((navigator as unknown as { deviceMemory?: number }).deviceMemory || 4) <= 2;
    let targetBaca = lemah ? 6 : 12;
    let targetKelopak = lemah ? 14 : 26;
    const sprite = [buatSprite('#f0b4b4', '#a3404f'), buatSprite('#e89a9f', '#7e1f30'), buatSprite('#f6d2c6', '#c27b7b')];
    const kelopak: Kelopak[] = [];
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    let W = innerWidth, H = innerHeight;
    let cX = W / 2, cY = H * 0.3, tujuanX = cX, tujuanY = cY, condong = 0;
    let gyroAktif = false, jalan = false, buka = false, mati = false;
    let tLalu = 0, rataDt = 16, cekAdaptasi = 0, lastGg: number | null = null;
    let raf = 0;
    let timerHabis: ReturnType<typeof setTimeout> | undefined;
    let timerUkur: ReturnType<typeof setTimeout> | undefined;

    const baru = (atas: boolean): Kelopak => ({
      x: Math.random() * W, y: atas ? -30 - Math.random() * H * 0.4 : Math.random() * H, s: 0.5 + Math.random() * 0.7,
      vy: 26 + Math.random() * 34, fase: Math.random() * 6.28, ayun: 16 + Math.random() * 34, rot: Math.random() * 6.28,
      vr: (Math.random() - 0.5) * 2.2, balik: Math.random() * 6.28, vb: 1 + Math.random() * 1.8, img: sprite[Math.floor(Math.random() * 3)],
    });
    const ukur = () => {
      W = innerWidth; H = innerHeight;
      kanvas.width = Math.round(W * dpr); kanvas.height = Math.round(H * dpr);
    };

    const putaran = (t: number) => {
      if (mati) return;
      if (document.hidden) { tLalu = t; raf = requestAnimationFrame(putaran); return; }
      const dt = tLalu ? Math.min(0.05, (t - tLalu) / 1000) : 0.016;
      tLalu = t;
      rataDt = rataDt * 0.95 + dt * 1000 * 0.05;
      if (t > 4000 && t - cekAdaptasi > 2000) {
        cekAdaptasi = t;
        if (rataDt > 24 && targetKelopak > 3) {
          targetKelopak = Math.floor(targetKelopak * 0.7); targetBaca = Math.floor(targetBaca * 0.7);
          if (targetKelopak <= 6) akar.classList.add('sc-hemat');
        }
      }
      const cahayaGerak = Math.abs(tujuanX - cX) > 0.3 || Math.abs(tujuanY - cY) > 0.3;
      if (cahayaGerak) {
        cX += (tujuanX - cX) * 0.06; cY += (tujuanY - cY) * 0.06;
        elCahaya.style.transform = `translate3d(${cX.toFixed(1)}px,${cY.toFixed(1)}px,0)`;
      }
      if (buka && stikerKop) {
        const gg = Math.round(Math.max(-2, Math.min(2, ((cX - W / 2) / W) * 5)) * 10) / 10;
        if (gg !== lastGg) { stikerKop.style.setProperty('--gg', `${gg}deg`); lastGg = gg; }
      }
      k2d.setTransform(1, 0, 0, 1, 0, 0);
      k2d.clearRect(0, 0, kanvas.width, kanvas.height);
      while (kelopak.length < targetKelopak) kelopak.push(baru(t > 1500));
      const detik = t / 1000;
      for (let i = 0; i < kelopak.length; i++) {
        const p = kelopak[i];
        p.y += p.vy * dt; p.rot += p.vr * dt; p.balik += p.vb * dt; p.x += condong * 40 * dt;
        if (p.y > H + 30) {
          if (kelopak.length > targetKelopak) kelopak.splice(i--, 1);
          else kelopak[i] = baru(true);
          continue;
        }
        const x = p.x + Math.sin(detik * 0.8 + p.fase) * p.ayun;
        const fy = Math.cos(p.balik), c = Math.cos(p.rot), s = Math.sin(p.rot), k = p.s * dpr;
        k2d.setTransform(c * k, s * k, -s * k * fy, c * k * fy, x * dpr, p.y * dpr);
        k2d.globalAlpha = 0.55 + Math.abs(fy) * 0.4;
        k2d.drawImage(p.img, -14, -12);
      }
      k2d.globalAlpha = 1;
      if (kelopak.length || cahayaGerak) raf = requestAnimationFrame(putaran);
      else jalan = false;
    };
    /* Loop tidur saat tak ada yang bergerak; bangun lagi lewat pointer, gyro, scroll, resize. */
    const bangun = () => {
      if (jalan || gerakMinim || mati) return;
      jalan = true; tLalu = 0;
      raf = requestAnimationFrame(putaran);
    };

    const geserPointer = (e: PointerEvent) => {
      if (gyroAktif) return;
      tujuanX = e.clientX; tujuanY = e.clientY; bangun();
    };
    const gyro = (e: DeviceOrientationEvent) => {
      if (e.gamma === null || e.beta === null) return;
      gyroAktif = true;
      const g = Math.max(-30, Math.min(30, e.gamma)), b = Math.max(-30, Math.min(30, e.beta - 45));
      const tx = W / 2 + (g / 30) * W * 0.45, ty = H * 0.35 + (b / 30) * H * 0.35;
      condong = g / 30;
      if (Math.abs(tx - tujuanX) > 2 || Math.abs(ty - tujuanY) > 2) { tujuanX = tx; tujuanY = ty; bangun(); }
    };
    const pasangGyro = () => window.addEventListener('deviceorientation', gyro, { passive: true });
    const saatUkur = () => { clearTimeout(timerUkur); timerUkur = setTimeout(() => { ukur(); bangun(); }, 150); };

    window.addEventListener('scroll', bangun, { passive: true });
    window.addEventListener('pointermove', geserPointer, { passive: true });
    window.addEventListener('sc-gyro', pasangGyro, { once: true });
    window.addEventListener('resize', saatUkur);
    if (!gerakMinim) {
      ukur();
      elCahaya.style.transform = `translate3d(${cX}px,${cY}px,0)`;
      bangun();
    }
    kendali.current = {
      atur: (b) => {
        buka = b;
        if (!b) return;
        targetKelopak = targetBaca;
        /* Kelopak berhenti turun setelah tamu mulai membaca; sisanya jatuh habis lalu kanvas tidur. */
        clearTimeout(timerHabis);
        timerHabis = setTimeout(() => { targetKelopak = 0; }, 9000);
        bangun();
      },
    };
    return () => {
      mati = true;
      cancelAnimationFrame(raf);
      clearTimeout(timerHabis); clearTimeout(timerUkur);
      window.removeEventListener('scroll', bangun);
      window.removeEventListener('pointermove', geserPointer);
      window.removeEventListener('sc-gyro', pasangGyro);
      window.removeEventListener('resize', saatUkur);
      window.removeEventListener('deviceorientation', gyro);
      kendali.current = null;
    };
  }, []);

  useEffect(() => { kendali.current?.atur(terbuka); }, [terbuka]);

  return (
    <>
      <div className="sc-meja" aria-hidden="true" />
      <div className="sc-vinyet" aria-hidden="true" />
      <div className="sc-cahaya" ref={cahayaRef} aria-hidden="true"><i /></div>
      <canvas id="sc-kanvas-kelopak" ref={kanvasRef} aria-hidden="true" />
    </>
  );
}
