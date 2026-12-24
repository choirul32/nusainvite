'use client';
/* eslint-disable @next/next/no-img-element */

import { useCallback, useEffect, useRef, useState, type CSSProperties, type PointerEvent } from 'react';
import { usePembuka } from '../adat/akar';
import { getar } from '../popup-jawa/gerak';
import type { DataSampul } from '../popup-jawa/tipe';
import { TIRAI } from './aset';
import { gemerisik, kicau, suara } from './bunyi';

/* Pembuka: tirai daun tiga lapis. Tiap sibakan jari (ke arah mana pun) membuka selapis; lapis yang sedang
   disibak mengikuti jari lewat --buka 0 sampai 1. */
const LAPIS = 3;

export default function Pintu({ d }: { d: DataSampul }) {
  const { fase, mulai } = usePembuka();
  const kotak = useRef<HTMLDivElement>(null);
  const k = useRef({ x: 0, tarik: false, lapis: 0, jam: [] as ReturnType<typeof setTimeout>[], lagu: false, usai: false });
  const [terbuka, setTerbuka] = useState(0);
  useEffect(() => { const b = k.current; return () => b.jam.forEach(clearTimeout); }, []);

  const atur = (n: number) => kotak.current?.querySelector<HTMLElement>(`[data-l="${k.current.lapis}"]`)?.style.setProperty('--buka', n.toFixed(3));
  const buka = useCallback(() => {
    const b = k.current;
    if (b.usai) return;
    b.lapis += 1;
    setTerbuka(b.lapis);
    gemerisik(1.3); suara.langkah(b.lapis * 2); getar(16);
    if (b.lapis === 2) kicau();
    if (b.lapis >= LAPIS) { b.usai = true; b.jam.push(setTimeout(() => { b.lagu = suara.laguBuka(); mulai(); }, 260)); }
  }, [mulai]);

  const gerak = (e: PointerEvent<HTMLDivElement>) => {
    const b = k.current;
    if (!b.tarik || b.usai) return;
    const n = Math.min(1, Math.abs(e.clientX - b.x) / Math.min(300, e.currentTarget.clientWidth * 0.55));
    atur(n * 0.55);
    if (n >= 0.8) { b.tarik = false; buka(); }
  };
  const lepas = () => { const b = k.current; if (b.tarik) atur(0); b.tarik = false; if (b.usai && !b.lagu) setTimeout(() => { b.lagu = suara.laguBuka(); }, 0); };

  return (
    <div ref={kotak} className="tm-pintu ra-pintu" onPointerDown={(e) => { if ((e.target as Element).closest('button')) return; e.currentTarget.setPointerCapture(e.pointerId); Object.assign(k.current, { tarik: true, x: e.clientX }); gemerisik(0.6); }} onPointerMove={gerak} onPointerUp={lepas} onPointerCancel={lepas}>
      {Array.from({ length: LAPIS }, (_, i) => (
        <div key={i} data-l={i} className={`ra-tirai${terbuka > i ? ' ra-terbuka' : ''}`} style={{ '--l': i, zIndex: LAPIS - i } as CSSProperties} aria-hidden="true">
          <img src={TIRAI[i % 2].src} alt="" draggable={false} /><img src={TIRAI[(i + 1) % 2].src} alt="" draggable={false} />
        </div>
      ))}
      <div className="tm-sapa ra-sapa">
        <p>Kepada Yth.</p>
        <strong className={d.tamu.length > 22 ? 'tm-panjang' : undefined}>{d.tamu}</strong>
        <p aria-live="polite">{terbuka === 0 ? 'Sibak daunnya ke samping. Ada air terjun di baliknya.' : terbuka < LAPIS ? `Terus sibak, tinggal ${LAPIS - terbuka} lapis lagi.` : 'Selamat datang.'}</p>
        <button className="ad-tombol" type="button" disabled={fase !== 'diam'} onClick={() => { for (let i = k.current.lapis; i < LAPIS; i++) k.current.jam.push(setTimeout(buka, (i - k.current.lapis) * 520)); }}>Sibakkan semuanya</button>
      </div>
    </div>
  );
}
