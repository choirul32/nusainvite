'use client';

import { useRef, type PointerEvent } from 'react';

/* Lilin yang diseret ke kolam lalu dilepas. Hanya jalan pintas: tombol "Nyalakan lilin" tetap ada,
   jadi elemen ini disembunyikan dari pembaca layar. */
export default function LilinSeret({ onLepas }: { onLepas: (x: number, y: number) => void }) {
  const awal = useRef<{ x: number; y: number } | null>(null);

  const geser = (el: HTMLElement, x: number, y: number) => { el.style.transform = x || y ? `translate(${x}px,${y}px) scale(1.1)` : ''; };
  const selesai = (e: PointerEvent<HTMLDivElement>, batal: boolean) => {
    const a = awal.current;
    if (!a) return;
    awal.current = null;
    e.currentTarget.classList.remove('ts-diseret');
    geser(e.currentTarget, 0, 0);
    if (!batal && Math.hypot(e.clientX - a.x, e.clientY - a.y) > 30) onLepas(e.clientX, e.clientY);
  };
  return (
    <div
      className="ts-seret" aria-hidden="true"
      onPointerDown={(e) => {
        if (!e.isPrimary) return;
        e.currentTarget.setPointerCapture(e.pointerId);
        e.currentTarget.classList.add('ts-diseret');
        awal.current = { x: e.clientX, y: e.clientY };
      }}
      onPointerMove={(e) => { const a = awal.current; if (a) geser(e.currentTarget, e.clientX - a.x, e.clientY - a.y); }}
      onPointerUp={(e) => selesai(e, false)}
      onPointerCancel={(e) => selesai(e, true)}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/taman-sari/gambar/teratai.webp" alt="" width={240} height={223} draggable={false} />
    </div>
  );
}
