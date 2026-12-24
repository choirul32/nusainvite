'use client';

import { useEffect, useRef } from 'react';
import type { DataKisah } from '../popup-jawa/tipe';
import { kurangiGerak } from '../popup-jawa/gerak';
import { PAYUNG } from './aset';

/* Kisah sebagai jalan berkelok: satu payung menggelinding mengikuti jalan saat halaman digulir.
   Jalan digambar dari letak tiap momen, jadi panjang teks berapa pun tetap pas. */

export default function JalanKisah({ kisah }: { kisah: DataKisah[] }) {
  const kotak = useRef<HTMLDivElement>(null);
  const jalur = useRef<SVGPathElement>(null);
  const jejak = useRef<SVGPathElement>(null);
  const roda = useRef<HTMLImageElement>(null);

  useEffect(() => {
    const [k, j, e, r] = [kotak.current, jalur.current, jejak.current, roda.current];
    if (!k || !j || !e || !r) return;
    let panjang = 0;
    let bingkai = 0;
    let terlihat = false;
    const diam = kurangiGerak();

    const susun = () => {
      const l = k.clientWidth;
      /* Lurus di samping teks, menyeberang hanya di sela antar momen. */
      const titik = [...k.querySelectorAll<HTMLElement>('li')].map((li, i) => ({ x: i % 2 === 0 ? 38 : l - 38, atas: li.offsetTop + 22, bawah: li.offsetTop + li.offsetHeight - 6 }));
      let d = `M${l / 2} 0`;
      let lalu = [l / 2, 0];
      for (const t of [...titik, { x: l / 2, atas: k.clientHeight, bawah: k.clientHeight }]) {
        const belok = (t.atas - lalu[1]) * 0.62;
        d += `C${lalu[0]} ${lalu[1] + belok} ${t.x} ${t.atas - belok} ${t.x} ${t.atas}V${t.bawah}`;
        lalu = [t.x, t.bawah];
      }
      j.setAttribute('d', d); e.setAttribute('d', d);
      panjang = j.getTotalLength();
      e.style.strokeDasharray = `${panjang}`;
      gerak();
    };
    const gerak = () => {
      bingkai = 0;
      const b = k.getBoundingClientRect();
      const maju = diam ? 1 : Math.min(1, Math.max(0, (window.innerHeight * 0.56 - b.top) / b.height));
      const s = panjang * maju;
      const t = j.getPointAtLength(s);
      r.style.transform = `translate(${t.x}px, ${t.y}px) rotate(${(s / 33) * 57.3}deg)`;
      e.style.strokeDashoffset = `${panjang - s}`;
      k.querySelectorAll<HTMLElement>('li').forEach((li) => li.classList.toggle('pg-lewat', li.offsetTop + 20 < t.y));
    };
    const saat = () => { if (terlihat && !bingkai) bingkai = requestAnimationFrame(gerak); };
    const io = new IntersectionObserver(([x]) => { terlihat = x.isIntersecting; saat(); }, { rootMargin: '20% 0px' });
    const ro = new ResizeObserver(susun);
    io.observe(k); ro.observe(k);
    window.addEventListener('scroll', saat, { passive: true });
    return () => { io.disconnect(); ro.disconnect(); window.removeEventListener('scroll', saat); cancelAnimationFrame(bingkai); };
  }, []);

  return (
    <div ref={kotak} className="pg-jalan">
      <svg aria-hidden="true"><path ref={jalur} /><path ref={jejak} /></svg>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img ref={roda} className="pg-roda-kecil" src={PAYUNG.merah.src} alt="" width={66} height={66} draggable={false} />
      <ol>
        {kisah.map((m, i) => (
          <li key={i}>
            {m.tahun ? <p className="pg-tahun">{m.tahun}</p> : null}
            <h3>{m.judul}</h3>
            {m.teks ? <p>{m.teks}</p> : null}
          </li>
        ))}
      </ol>
    </div>
  );
}
