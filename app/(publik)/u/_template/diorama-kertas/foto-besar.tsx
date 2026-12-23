'use client';

import { useEffect, useRef, type PointerEvent } from 'react';
import { kurangiGerak } from '../popup-jawa/gerak';
import type { FotoGaleri } from '../popup-jawa/tipe';

/* Isi lightbox: kartu foto teratas mengikuti jari, lalu terlempar ke samping atau memantul balik.
   Animasi masuk bisa langsung ditangkap lagi, jadi geseran cepat berturut-turut tidak hilang. */

type Props = { foto: FotoGaleri[]; ke: number; onPindah: (n: 1 | -1) => void; onTutup: () => void };

export default function FotoBesar({ foto, ke, onPindah, onTutup }: Props) {
  const kartu = useRef<HTMLDivElement>(null);
  const seret = useRef<{ x0: number; x: number; t: number; laju: number } | null>(null);
  const arah = useRef<1 | -1 | 0>(0);
  const pergi = useRef(false);
  const banyak = foto.length > 1;
  const f = foto[ke];

  /* Foto berikutnya masuk dari sisi yang berlawanan; tetangganya diunduh lebih dulu. */
  useEffect(() => {
    pergi.current = false;
    if (banyak) for (const n of [1, foto.length - 1]) new Image().src = foto[(ke + n) % foto.length].src;
    const el = kartu.current;
    if (!el) return;
    el.style.transform = '';
    el.getAnimations().forEach((a) => a.cancel());
    if (!arah.current || kurangiGerak()) return;
    el.animate([
      { transform: `translate3d(${arah.current * 46}%,0,0) rotate(${arah.current * 7}deg)`, opacity: 0 },
      { transform: 'none', opacity: 1 },
    ], { duration: 260, easing: 'cubic-bezier(.2,.9,.3,1.15)' });
  }, [ke, foto, banyak]);

  const pindah = (n: 1 | -1) => {
    const el = kartu.current;
    if (!banyak || !el || pergi.current) return;
    arah.current = n;
    if (kurangiGerak()) { onPindah(n); return; }
    pergi.current = true;
    const dari = getComputedStyle(el).transform;
    el.animate([
      { transform: dari === 'none' ? 'translate3d(0,0,0)' : dari, opacity: 1 },
      { transform: `translate3d(${-n * 90}%,0,0) rotate(${-n * 10}deg)`, opacity: 0 },
    ], { duration: 130, easing: 'ease-in', fill: 'forwards' }).finished.then(() => onPindah(n), () => {});
  };

  const pegang = (e: PointerEvent<HTMLDivElement>) => {
    if (!banyak || pergi.current || !e.isPrimary || e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    e.currentTarget.getAnimations().forEach((a) => a.cancel());
    seret.current = { x0: e.clientX, x: e.clientX, t: e.timeStamp, laju: 0 };
  };
  const geser = (e: PointerEvent<HTMLDivElement>) => {
    const s = seret.current;
    if (!s) return;
    const dt = Math.max(1, e.timeStamp - s.t);
    s.laju += (((e.clientX - s.x) / dt) * 1000 - s.laju) * Math.min(1, dt / 40);
    s.x = e.clientX; s.t = e.timeStamp;
    const dx = s.x - s.x0;
    e.currentTarget.style.transform = `translate3d(${dx}px,0,0) rotate(${(dx * 0.035).toFixed(2)}deg)`;
  };
  const lepas = (e: PointerEvent<HTMLDivElement>) => {
    const s = seret.current;
    seret.current = null;
    if (!s) return;
    const dx = s.x - s.x0;
    const cepat = e.timeStamp - s.t < 90 && Math.abs(s.laju) > 350 && dx * s.laju > 0;
    if (e.type === 'pointerup' && Math.abs(dx) > 12 && (cepat || Math.abs(dx) > 70)) { pindah(dx < 0 ? 1 : -1); return; }
    const el = e.currentTarget;
    const dari = el.style.transform;
    el.style.transform = '';
    if (dari && !kurangiGerak()) el.animate([{ transform: dari }, { transform: 'none' }], { duration: 280, easing: 'cubic-bezier(.3,1.5,.5,1)' });
  };

  return (
    <div className="dk-modal-isi">
      <div className="dk-tumpuk">
        <div className="dk-foto-besar" ref={kartu} onPointerDown={pegang} onPointerMove={geser} onPointerUp={lepas} onPointerCancel={lepas}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={f.src} alt={f.alt} draggable={false} />
          {f.ket ? <h4>{f.ket}</h4> : null}
        </div>
      </div>
      <div className="dk-modal-kendali">
        {banyak ? <button className="dk-tombol dk-garis" type="button" aria-label="Foto sebelumnya" onClick={() => pindah(-1)}>‹</button> : null}
        <button className="dk-tombol" type="button" onClick={onTutup}>Tutup</button>
        {banyak ? <button className="dk-tombol dk-garis" type="button" aria-label="Foto berikutnya" onClick={() => pindah(1)}>›</button> : null}
      </div>
    </div>
  );
}
