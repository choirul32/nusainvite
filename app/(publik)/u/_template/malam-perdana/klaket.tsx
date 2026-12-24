'use client';

import { useEffect, useRef, useState } from 'react';
import { sembur } from '../laris/sembur';
import { getar } from '../popup-jawa/gerak';
import { SEMBUR } from './aset';
import { klak } from './bunyi';

const Belang = ({ n = 7 }: { n?: number }) => <>{Array.from({ length: n }, (_, i) => <polygon key={i} points={`${i * 40 - 8},0 ${i * 40 + 12},0 ${i * 40 + 28},24 ${i * 40 + 8},24`} fill={i % 2 ? '#ee7424' : '#f8e7c6'} />)}</>;

/** Papan klaket. Bilahnya menutup sekali saat terlihat, lalu tiap kali diketuk. */
export default function Klaket({ nama }: { nama: string }) {
  const el = useRef<HTMLButtonElement>(null);
  const [ambil, setAmbil] = useState(1);
  const [tepuk, setTepuk] = useState(0);
  useEffect(() => {
    const k = el.current;
    if (!k) return;
    const io = new IntersectionObserver((e) => { if (e[e.length - 1].isIntersecting) { io.disconnect(); setTepuk(1); } }, { threshold: 0.8 });
    io.observe(k);
    return () => io.disconnect();
  }, []);
  return (
    <button ref={el} type="button" className="mp-klaket" onClick={() => { setTepuk((v) => v + 1); setAmbil((v) => (v % 99) + 1); setTimeout(() => { klak(); getar(14); sembur(el.current, SEMBUR, { x: 30, y: 30, n: 10, jauh: 100 }); }, 170); }}>
      <i className="ad-samar">Tepukkan papan klaket.</i>
      <svg viewBox="0 0 260 190" aria-hidden="true">
        <g key={tepuk} className={tepuk ? 'mp-tepuk' : ''}><rect x="6" y="14" width="248" height="24" fill="#0d1531" /><svg x="6" y="14" width="248" height="24"><Belang /></svg><path d="M6 14H254V38H6Z" fill="none" stroke="#c08a3e" strokeWidth="3" /></g>
        <rect x="6" y="40" width="248" height="24" fill="#0d1531" /><svg x="6" y="40" width="248" height="24"><g transform="matrix(1 0 0 -1 0 24)"><Belang /></g></svg>
        <path d="M6 40H254V184H6Z" fill="none" stroke="#c08a3e" strokeWidth="3" /><path d="M7.5 64H252.5V182.5H7.5Z" fill="#0d1531" />
        <path d="M6 64H254M6 124H254M92 124V184M172 124V184" stroke="#c08a3e" strokeWidth="2" /><path d="M6 14l20 13-20 13Z" fill="#c08a3e" />
      </svg>
      <span className="mp-klaket-nama" style={{ '--n': nama.length } as React.CSSProperties}>{nama}</span>
      <span><small>Adegan</small>1</span><span><small>Ambil</small>{ambil}</span><span><small>Rol</small>2</span>
    </button>
  );
}
