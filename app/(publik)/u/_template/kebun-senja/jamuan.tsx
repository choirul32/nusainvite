'use client';
/* eslint-disable @next/next/no-img-element */

import { useRef, useState, type CSSProperties, type PointerEvent } from 'react';
import type { Gambar } from '../adat/rumpun';
import { sembur } from '../laris/sembur';
import { getar, kurangiGerak } from '../popup-jawa/gerak';
import { IKAT, LENTERA, PIRING, SEMBUR, SENDOK, SERBET, TALENAN } from './aset';
import { ding, genjreng, kayu, keramik } from './bunyi';

/* Meja jamuan dilihat dari atas. Barang di keranjang diseret ke meja atau cukup diketuk; ia selalu jatuh
   tepat di tempatnya, jadi mejanya pasti bisa selesai. */
type Barang = { id: string; nama: string; g: Gambar; /** Titik tengah dan lebar di meja (persen), lalu putaran. */ x: number; y: number; l: number; r: number };
const BARANG: Barang[] = [
  { id: 'piring', nama: 'Piring', g: PIRING, x: 50, y: 66, l: 36, r: 0 },
  { id: 'serbet', nama: 'Serbet', g: SERBET, x: 17, y: 66, l: 18, r: 0 },
  { id: 'sendok', nama: 'Garpu dan pisau', g: SENDOK, x: 82, y: 66, l: 12.5, r: 0 },
  { id: 'lentera', nama: 'Lentera', g: LENTERA, x: 19, y: 23, l: 20, r: 0 },
  { id: 'ikat', nama: 'Bunga kering', g: IKAT, x: 82, y: 23, l: 19, r: 24 },
  { id: 'roti', nama: 'Roti', g: TALENAN, x: 50, y: 23, l: 17.5, r: 90 },
];

export default function Jamuan({ roti }: { roti: boolean }) {
  const meja = useRef<HTMLDivElement>(null);
  const seret = useRef<{ x: number; y: number; jauh: boolean } | null>(null);
  const [ada, setAda] = useState<string[]>([]);
  const selesai = ada.length === BARANG.length;

  const taruh = (b: Barang, dari: DOMRect) => {
    if (ada.includes(b.id)) return;
    const tempat = meja.current?.querySelector<HTMLElement>(`[data-b="${b.id}"]`);
    if (tempat && !kurangiGerak()) {
      const k = tempat.getBoundingClientRect();
      const s = Math.max(0.2, dari.height / Math.max(1, k.height));
      tempat.animate([
        { translate: `${dari.x + dari.width / 2 - k.x - k.width / 2}px ${dari.y + dari.height / 2 - k.y - k.height / 2}px`, scale: s, opacity: 1 },
        { translate: '0 -14px', scale: 1.14, opacity: 1, offset: 0.7 }, { translate: '0 0', scale: 1, opacity: 1 },
      ], { duration: 560, easing: 'cubic-bezier(.3,.7,.3,1)' });
    }
    if (b.id === 'piring' || b.id === 'sendok') keramik(); else kayu();
    getar(8);
    setAda([...ada, b.id]);
    if (ada.length + 1 === BARANG.length) setTimeout(() => { genjreng(); ding(5); sembur(meja.current, SEMBUR, { x: 50, y: 45, n: 20, jauh: 170 }); }, kurangiGerak() ? 0 : 520);
  };

  const tekan = (e: PointerEvent<HTMLButtonElement>) => { seret.current = { x: e.clientX, y: e.clientY, jauh: false }; e.currentTarget.setPointerCapture(e.pointerId); };
  const geser = (e: PointerEvent<HTMLButtonElement>) => {
    const s = seret.current;
    if (!s) return;
    const [dx, dy] = [e.clientX - s.x, e.clientY - s.y];
    if (Math.hypot(dx, dy) > 8) s.jauh = true;
    if (s.jauh) { e.currentTarget.style.translate = `${dx}px ${dy}px`; e.currentTarget.classList.add('kb-diseret'); }
  };
  const lepas = (e: PointerEvent<HTMLButtonElement>, b: Barang) => {
    const s = seret.current;
    const el = e.currentTarget;
    const kotak = el.getBoundingClientRect();
    if (s?.jauh) {
      const k = meja.current?.getBoundingClientRect();
      const kena = k && e.clientX > k.left - 20 && e.clientX < k.right + 20 && e.clientY > k.top - 20 && e.clientY < k.bottom + 20;
      if (kena) taruh(b, kotak);
      else if (!kurangiGerak()) el.animate([{ translate: el.style.translate }, { translate: '0 0' }], { duration: 260, easing: 'ease-out' });
      el.style.translate = '';
      el.classList.remove('kb-diseret');
      /* Klik yang menyusul seretan tidak boleh menaruh barangnya. */
      setTimeout(() => { seret.current = null; }, 0);
    } else seret.current = null;
  };

  return (
    <div className={`kb-tata tm-tanpa-ketuk${selesai ? ' kb-jadi' : ''}`}>
      <div ref={meja} className="kb-meja-jamuan" aria-hidden="true">
        <i className="kb-taplak" />
        {BARANG.map((b) => (
          <span key={b.id} style={{ left: `${b.x}%`, top: `${b.y}%`, width: `${b.l}%`, rotate: `${b.r}deg`, aspectRatio: `${b.g.w} / ${b.g.h}` } as CSSProperties} className={ada.includes(b.id) ? 'kb-ada' : ''}>
            <img data-b={b.id} src={b.g.src} alt="" width={b.g.w} height={b.g.h} loading="lazy" draggable={false} />
          </span>
        ))}
      </div>
      <p className="kb-ket" role="status">{selesai ? 'Mejanya siap. Sampai bertemu di jamuan kami.' : ada.length ? `${ada.length} dari ${BARANG.length} sudah di meja.` : 'Bantu kami menata meja: seret atau ketuk satu per satu.'}</p>
      {selesai ? <button className="ad-tombol" type="button" onClick={() => { setAda([]); kayu(); }}>Tata lagi</button> : (
        <ul className="kb-bakul">
          {BARANG.filter((b) => !ada.includes(b.id)).map((b) => {
            const tunggu = b.id === 'roti' && !roti;
            return (
              <li key={b.id}>
                <button type="button" disabled={tunggu} aria-label={tunggu ? 'Roti, masih di oven' : `Taruh ${b.nama.toLowerCase()} di meja`} onPointerDown={tekan} onPointerMove={geser} onPointerUp={(e) => lepas(e, b)} onPointerCancel={(e) => lepas(e, b)} onClick={(e) => { if (!seret.current?.jauh) taruh(b, e.currentTarget.getBoundingClientRect()); }}>
                  <img src={b.g.src} alt="" width={b.g.w} height={b.g.h} loading="lazy" draggable={false} />
                </button>
                {tunggu ? <span>masih di oven</span> : null}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
