'use client';

import { useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import type { DataHtml } from './data';

/* Template HTML dijalankan di bingkai layar penuh dari situs sendiri. Data diserahkan lewat `window.__undangan`,
   yang dibaca dasar.js sebelum halaman menyusun isinya; pengiriman RSVP dan doa dilakukan dasar.js ke API biasa. */

type Jembatan = { data: DataHtml; segarkan: () => void };
declare global { interface Window { __undangan?: Jembatan } }

export default function Bingkai({ kode, data }: { kode: string; data: DataHtml }) {
  const router = useRouter();
  const bingkai = useRef<HTMLIFrameElement>(null);
  useEffect(() => {
    window.__undangan = { data, segarkan: () => router.refresh() };
    const el = bingkai.current;
    if (!el) return;
    /* Alamat baru dipasang setelah data siap. Data berikutnya (mis. kode QR setelah RSVP) cukup diberitahukan. */
    if (!el.src) el.src = `/prototipe/${kode}/index.html`;
    else el.contentWindow?.dispatchEvent(new Event('undangan-baru'));
  }, [data, kode, router]);
  return (
    <main style={{ position: 'fixed', inset: 0, background: '#111' }}>
      <h1 style={{ position: 'absolute', width: 1, height: 1, overflow: 'hidden', clipPath: 'inset(50%)' }}>Undangan {data.nama1} dan {data.nama2}</h1>
      <iframe ref={bingkai} title={`Undangan ${data.nama1} dan ${data.nama2}`} allow="autoplay; clipboard-write" style={{ display: 'block', width: '100%', height: '100%', border: 0 }} />
      <noscript><p style={{ padding: 24, color: '#fff' }}>Aktifkan JavaScript untuk membuka undangan ini.</p></noscript>
    </main>
  );
}
