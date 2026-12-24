'use client';

import { useEffect, useRef, useState, type PointerEvent } from 'react';
import { sembur } from '../laris/sembur';
import { getar } from '../popup-jawa/gerak';
import { NAMA_UBIN, SEMBUR, UBIN } from './aset';
import { angkat, denting, menyala, tak } from './bunyi';
import { muat } from './glasir';
import { Rakit } from './rakit';
import { acak, pecahkan } from './retak';

const URUT = [4, 1, 5, 0, 3, 2];
const KEPING = 7;

/** Permainan: satu ubin pecah tujuh disambung lagi. Ketukan juga cukup, jadi selalu bisa selesai. */
export default function Sambung() {
  const kotak = useRef<HTMLDivElement>(null);
  const kanvas = useRef<HTMLCanvasElement>(null);
  const rakit = useRef<Rakit | null>(null);
  const [ke, setKe] = useState(0);
  const [sudah, setSudah] = useState(0);
  const u = URUT[ke % URUT.length];
  const usai = sudah >= KEPING;

  useEffect(() => {
    const el = kanvas.current;
    const o = kotak.current;
    if (!el || !o) return;
    let r: Rakit | null = null;
    /* Baru disiapkan saat hampir terlihat. */
    const io = new IntersectionObserver((e) => {
      if (!e[e.length - 1].isIntersecting || r) return;
      r = new Rakit(el, {
        motif: [], gambar: async () => ({ burung: await muat(UBIN[u].src) }), magnet: 78, alas: true,
        susun: (l, t) => {
          const s = Math.min(300, l * 0.72, t - 196);
          const p = pecahkan({ w: s, h: s, n: KEPING, benih: u * 5 + 3, rata: true });
          const a = acak(u + 11);
          const [gx, gy] = [(l - s) / 2, 14];
          const baki = t - s - 34;
          const acakan = p.keping.map((_, i) => i).sort((x, y) => ((x * 5 + u) % KEPING) - ((y * 5 + u) % KEPING));
          return {
            p, geser: [gx, gy], tebal: 7, emas: 6, resep: { isi: () => 'burung', bentang: [0, 0, s, s] },
            sebar: (k, i) => {
              const n = acakan.indexOf(i);
              const atas = n < 4;
              const x = atas ? (l * (n + 0.5)) / 4 : (l * (n - 4 + 0.75)) / 3.5;
              const y = s + 26 + gy + baki * (atas ? 0.27 : 0.74);
              return { x: x - gx - k.x + (a() - 0.5) * 12, y: y - gy - k.y + (a() - 0.5) * 12, r: (a() - 0.5) * 1.1 };
            },
          };
        },
        saatAngkat: angkat,
        saatPas: (n, semua) => {
          setSudah(n); denting(n); getar([8, 30, 10]);
          if (n < semua) return;
          setTimeout(() => { r?.nyalakan(1300); menyala(); sembur(o, SEMBUR, { x: 50, y: 34, n: 22, jauh: 190 }); }, 380);
        },
      });
      rakit.current = r;
    }, { rootMargin: '40% 0px' });
    io.observe(el);
    /* Halaman tetap bisa digulir dari sini, kecuali bila jari tepat di atas keping lepas. */
    const cegah = (e: TouchEvent) => { const q = el.getBoundingClientRect(); const j = e.touches[0]; if (rakit.current?.kena(j.clientX - q.left, j.clientY - q.top)) e.preventDefault(); };
    el.addEventListener('touchstart', cegah, { passive: false });
    return () => { io.disconnect(); r?.henti(); rakit.current = null; el.removeEventListener('touchstart', cegah); };
  }, [u]);

  const di = (e: PointerEvent<HTMLElement>): [number, number] => { const q = e.currentTarget.getBoundingClientRect(); return [e.clientX - q.left, e.clientY - q.top]; };
  return (
    <div ref={kotak} className="re-sambung tm-tanpa-ketuk">
      <canvas
        key={u} ref={kanvas} role="img" aria-label={`Ubin pecah bergambar ${NAMA_UBIN[u].toLowerCase()}, ${sudah} dari ${KEPING} keping tersambung`}
        onPointerDown={(e) => { if (rakit.current?.tekan(...di(e))) e.currentTarget.setPointerCapture(e.pointerId); }} onPointerMove={(e) => rakit.current?.geser(...di(e))} onPointerUp={() => rakit.current?.lepas()} onPointerCancel={() => rakit.current?.lepas()}
      />
      <p className="re-ket" role="status">{usai ? `${NAMA_UBIN[u]} sudah utuh, dengan garis emasnya sendiri.` : sudah ? `${sudah} dari ${KEPING} keping tersambung.` : 'Geser tiap keping ke ubinnya, atau ketuk saja.'}</p>
      <div className="ad-baris re-tengahkan">
        {usai
          ? <button key="lagi" className="ad-tombol ad-utama" type="button" onClick={() => { tak(3); setSudah(0); setKe(ke + 1); }}>Ubin berikutnya</button>
          : <button key="bantu" className="ad-tombol" type="button" onClick={() => rakit.current?.bantu()}>Sambungkan satu</button>}
      </div>
    </div>
  );
}
