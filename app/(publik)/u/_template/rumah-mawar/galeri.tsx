'use client';
/* eslint-disable @next/next/no-img-element */

import { useCallback, useEffect, useRef, useState, type PointerEvent } from 'react';
import GaleriBesar from '../adat/galeri-besar';
import { kurangiGerak } from '../popup-jawa/gerak';
import type { FotoGaleri } from '../popup-jawa/tipe';
import { bunyiLap, suara } from './bunyi';

/* Galeri di balik kaca berembun: usap embunnya, fotonya terlihat. */
export default function Galeri({ foto }: { foto: FotoGaleri[] }) {
  const kanvas = useRef<HTMLCanvasElement>(null);
  const k = useRef({ x: 0, y: 0, usap: false, sapu: 0, jernih: false });
  const [ke, setKe] = useState(0);
  const [jernih, setJernih] = useState(false);
  const [besar, setBesar] = useState<number | null>(null);

  const embun = useCallback(() => {
    const el = kanvas.current;
    const c = el?.getContext('2d');
    if (!el || !c) return;
    const f = Math.min(2, window.devicePixelRatio || 1);
    el.width = el.clientWidth * f; el.height = el.clientHeight * f;
    c.globalCompositeOperation = 'source-over';
    const g = c.createLinearGradient(0, 0, el.width, el.height);
    g.addColorStop(0, '#eef4eef2'); g.addColorStop(0.5, '#dfe9e0ea'); g.addColorStop(1, '#f7e9e3f0');
    c.fillStyle = g; c.fillRect(0, 0, el.width, el.height);
    for (let i = 0; i < 170; i++) {
      const [x, y, r] = [Math.random() * el.width, Math.random() * el.height, (1 + Math.random() ** 3 * 6) * f];
      c.fillStyle = '#ffffffb0'; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill();
      c.fillStyle = '#7f9a8655'; c.beginPath(); c.arc(x + r * 0.2, y + r * 0.3, r * 0.6, 0, 7); c.fill();
    }
    Object.assign(k.current, { sapu: 0, jernih: false });
  }, []);
  useEffect(() => { embun(); window.addEventListener('resize', embun); return () => window.removeEventListener('resize', embun); }, [ke, embun]);

  const bersihkan = () => { if (k.current.jernih) return; k.current.jernih = true; setJernih(true); suara.mekar(); };
  const lap = (e: PointerEvent<HTMLCanvasElement>, awal: boolean) => {
    const el = e.currentTarget;
    const c = el.getContext('2d');
    if (!c) return;
    const r = el.getBoundingClientRect();
    const f = el.width / r.width;
    const [x, y] = [(e.clientX - r.left) * f, (e.clientY - r.top) * f];
    const b = k.current;
    if (awal) { b.x = x; b.y = y; b.usap = true; }
    c.globalCompositeOperation = 'destination-out';
    c.lineWidth = 58 * f; c.lineCap = 'round'; c.shadowColor = '#000'; c.shadowBlur = 14 * f;
    c.beginPath(); c.moveTo(b.x, b.y); c.lineTo(x + 0.1, y); c.stroke();
    const jarak = Math.hypot(x - b.x, y - b.y) / f;
    if (Math.floor((b.sapu + jarak) / 60) > Math.floor(b.sapu / 60)) bunyiLap();
    b.sapu += jarak;
    b.x = x; b.y = y;
    if (b.sapu > r.width * 3.1) bersihkan();
  };
  const geser = (n: number) => { setJernih(false); setKe((i) => (i + n + foto.length) % foto.length); };

  return (
    <>
      <div className={`rm-jendela${jernih ? ' rm-jernih' : ''}`}>
        <img key={ke} src={foto[ke].src} alt={foto[ke].alt} loading="lazy" draggable={false} />
        <canvas ref={kanvas} className="rm-embun" aria-hidden="true" onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); lap(e, true); }} onPointerMove={(e) => { if (k.current.usap) lap(e, false); }} onPointerUp={() => { k.current.usap = false; }} onPointerCancel={() => { k.current.usap = false; }} />
        <i className="rm-kisi" aria-hidden="true" />
      </div>
      <p className="tm-ket" aria-live="polite">{jernih || kurangiGerak() ? foto[ke].ket || `Foto ${ke + 1} dari ${foto.length}` : 'Usap embun di kacanya.'}</p>
      <div className="ad-baris">
        {foto.length > 1 ? <button className="ad-tombol" type="button" onClick={() => geser(-1)}>Sebelumnya</button> : null}
        {jernih ? <button className="ad-tombol" type="button" onClick={() => setBesar(ke)}>Perbesar</button> : <button className="ad-tombol" type="button" onClick={bersihkan}>Bersihkan</button>}
        {foto.length > 1 ? <button className="ad-tombol" type="button" onClick={() => geser(1)}>Berikutnya</button> : null}
      </div>
      <GaleriBesar foto={foto} ke={besar} onKe={setBesar} />
    </>
  );
}
