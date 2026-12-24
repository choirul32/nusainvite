'use client';

import { useEffect, useRef } from 'react';
import { kurangiGerak } from '../popup-jawa/gerak';

/* Ketuk tempat kosong mana pun, dan bunga tumbuh di sana. Elemennya dibuat langsung (bukan lewat React):
   hanya hiasan, jumlahnya dibatasi, dan tidak boleh memicu render ulang isi undangan. */

const BATAS = 40;
const ABAIKAN = 'a,button,input,select,textarea,label,dialog,canvas:not(.tm-hampar),.tm-tanpa-ketuk';
const TULISAN = 'p,h1,h2,h3,dt,dd,cite,legend';

type Props = { bunga: string[]; daun: string; kelopak: string; bunyi: (i: number) => void };

export default function KetukTumbuh({ bunga, daun, kelopak, bunyi }: Props) {
  const wadah = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const w = wadah.current;
    const isi = w?.parentElement;
    if (!w || !isi) return;
    let n = 0;
    const gambar = (src: string, kelas: string) => { const im = document.createElement('img'); im.src = src; im.alt = ''; im.draggable = false; im.className = kelas; return im; };
    const saat = (e: MouseEvent) => {
      if ((e.target as Element).closest?.(ABAIKAN) || window.getSelection()?.toString()) return;
      const k = isi.getBoundingClientRect();
      const i = document.createElement('i');
      const u = 42 + ((n * 29) % 34);
      i.style.cssText = `left:${e.clientX - k.left}px;top:${e.clientY - k.top}px;--u:${u}px;--r:${((n * 47) % 70) - 35}deg`;
      for (const r of [-150, -35, 75]) { const d = gambar(daun, 'tm-daun'); d.style.setProperty('--s', `${r + ((n * 31) % 40)}deg`); i.append(d); }
      i.append(gambar(bunga[n % bunga.length], 'tm-mekar'));
      if (!kurangiGerak()) {
        for (let j = 0; j < 7; j++) {
          const p = gambar(kelopak, 'tm-serpih');
          i.append(p);
          const a = (j / 7) * 6.28 + n;
          const s = 46 + ((j * 37 + n * 13) % 44);
          p.animate([
            { transform: 'translate(-50%,-50%) scale(.3)', opacity: 1 },
            { transform: `translate(calc(-50% + ${Math.cos(a) * s}px), calc(-50% + ${Math.sin(a) * s}px)) rotate(${a * 90}deg)`, opacity: 1, offset: 0.4 },
            { transform: `translate(calc(-50% + ${Math.cos(a) * s * 1.2}px), calc(-50% + ${Math.sin(a) * s + 80}px)) rotate(${a * 170}deg)`, opacity: 0 },
          ], { duration: 1300 + j * 70, easing: 'cubic-bezier(.15,.7,.4,1)' }).onfinish = () => p.remove();
        }
      }
      w.append(i);
      /* Di atas tulisan bunganya hanya singgah, supaya undangannya tetap terbaca. */
      if ((e.target as Element).closest(TULISAN)) {
        const pergi = i.animate([{ opacity: 1 }, { opacity: 0, transform: 'translateY(26px) rotate(30deg)' }], { duration: 700, delay: 1100, fill: 'forwards' });
        pergi.onfinish = () => i.remove();
      }
      while (w.childElementCount > BATAS) w.firstElementChild?.remove();
      bunyi(n++);
    };
    isi.addEventListener('click', saat);
    return () => isi.removeEventListener('click', saat);
  }, [bunga, daun, kelopak, bunyi]);
  return <div ref={wadah} className="tm-ketuk" aria-hidden="true" />;
}
