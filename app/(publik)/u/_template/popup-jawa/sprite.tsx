/* Sprite SVG bersama template Pop-up Jawa: gradien lilin, filter tinta stempel, jalur teks
   melingkar, segel lilin, motif kawung, dan ikon. Semua id berawalan "pj-" agar tidak bentrok. */

export default function Sprite({ inisial }: { inisial: string }) {
  return (
    <svg className="pj-sprite" aria-hidden="true" focusable="false">
      <defs>
        <radialGradient id="pj-lilin" cx="38%" cy="32%" r="72%">
          <stop offset="0" stopColor="#c0604a" /><stop offset=".55" stopColor="#8a3b2e" /><stop offset="1" stopColor="#5a2118" />
        </radialGradient>
        <filter id="pj-tinta">
          <feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" result="n" />
          <feColorMatrix in="n" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -2.4 1.75" result="m" />
          <feComposite in="SourceGraphic" in2="m" operator="in" />
        </filter>
        <path id="pj-lingkar" d="M100 100 m-74 0 a74 74 0 1 1 148 0 a74 74 0 1 1 -148 0" />
      </defs>
      <symbol id="pj-s-segel" viewBox="0 0 100 100">
        <path d="M50 4C62 3 70 9 79 13s16 15 17 27-1 22-6 31-15 19-27 23-23 3-33-2S9 78 5 66 3 41 8 30 24 9 36 6s9-2 14-2Z" fill="url(#pj-lilin)" />
        <circle cx="50" cy="50" r="31" fill="none" stroke="#e7b9a6" strokeOpacity=".45" strokeWidth="1.6" />
        <circle cx="50" cy="50" r="26" fill="none" stroke="#3d130d" strokeOpacity=".25" strokeWidth="1" />
        <text x="50" y="59" textAnchor="middle" fontFamily="'PJ Cormorant',Georgia,serif" fontWeight="600" fontSize="25" fill="#f3d2c1" fillOpacity=".9">{inisial}</text>
      </symbol>
      <symbol id="pj-kawung" viewBox="0 0 40 40">
        <g fill="none" stroke="currentColor" strokeWidth="1.3">
          <ellipse cx="20" cy="10.5" rx="5.5" ry="8.5" /><ellipse cx="20" cy="29.5" rx="5.5" ry="8.5" />
          <ellipse cx="10.5" cy="20" rx="8.5" ry="5.5" /><ellipse cx="29.5" cy="20" rx="8.5" ry="5.5" />
        </g>
        <circle cx="20" cy="20" r="1.8" fill="currentColor" />
      </symbol>
      <symbol id="pj-i-peta" viewBox="0 0 24 24"><path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21Z" fill="none" stroke="currentColor" strokeWidth="1.8" /><circle cx="12" cy="9.5" r="2.5" fill="none" stroke="currentColor" strokeWidth="1.8" /></symbol>
      <symbol id="pj-i-kal" viewBox="0 0 24 24"><rect x="3.5" y="5" width="17" height="15" rx="2" fill="none" stroke="currentColor" strokeWidth="1.8" /><path d="M3.5 10h17M8 3v4M16 3v4" stroke="currentColor" strokeWidth="1.8" fill="none" /></symbol>
      <symbol id="pj-i-ig" viewBox="0 0 24 24"><rect x="3.5" y="3.5" width="17" height="17" rx="5" fill="none" stroke="currentColor" strokeWidth="1.8" /><circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" strokeWidth="1.8" /><circle cx="17.3" cy="6.7" r="1.1" fill="currentColor" /></symbol>
      <symbol id="pj-i-salin" viewBox="0 0 24 24"><rect x="8" y="8" width="12" height="12" rx="2" fill="none" stroke="currentColor" strokeWidth="1.8" /><path d="M16 8V5.5A1.5 1.5 0 0 0 14.5 4h-9A1.5 1.5 0 0 0 4 5.5v9A1.5 1.5 0 0 0 5.5 16H8" fill="none" stroke="currentColor" strokeWidth="1.8" /></symbol>
      <symbol id="pj-i-x" viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></symbol>
      <symbol id="pj-i-kiri" viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></symbol>
      <symbol id="pj-i-kanan" viewBox="0 0 24 24"><path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></symbol>
      <symbol id="pj-i-live" viewBox="0 0 24 24"><rect x="3" y="6" width="13" height="12" rx="2" fill="none" stroke="currentColor" strokeWidth="1.8" /><path d="M16 10.5l5-2.5v8l-5-2.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" /></symbol>
    </svg>
  );
}
