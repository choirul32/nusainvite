/* Sprite SVG Peta Petualangan: ikon (pt-i-*), ikon titik peta (pt-p-*), bidak, dan dekor peta. */

export default function Sprite() {
  return (
    <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true">
      <symbol id="pt-i-pin" viewBox="0 0 24 24"><path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z" /><circle cx="12" cy="9.5" r="2.5" /></symbol>
      <symbol id="pt-i-jam" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></symbol>
      <symbol id="pt-i-kalender" viewBox="0 0 24 24"><rect x="3.5" y="5" width="17" height="15" rx="1.5" /><path d="M3.5 10h17M8 3v4M16 3v4" /></symbol>
      <symbol id="pt-i-salin" viewBox="0 0 24 24"><rect x="8" y="8" width="12" height="12" rx="1.5" /><path d="M16 8V5.5A1.5 1.5 0 0 0 14.5 4h-9A1.5 1.5 0 0 0 4 5.5v9A1.5 1.5 0 0 0 5.5 16H8" /></symbol>
      <symbol id="pt-i-bagi" viewBox="0 0 24 24"><circle cx="18" cy="5.5" r="2.5" /><circle cx="6" cy="12" r="2.5" /><circle cx="18" cy="18.5" r="2.5" /><path d="M8.2 10.8l7.6-4M8.2 13.2l7.6 4" /></symbol>
      <symbol id="pt-i-not" viewBox="0 0 24 24"><path d="M9 18V5l11-2v13" /><circle cx="6.5" cy="18" r="2.5" /><circle cx="17.5" cy="16" r="2.5" /></symbol>
      <symbol id="pt-i-kiri" viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7" /></symbol>
      <symbol id="pt-i-kanan" viewBox="0 0 24 24"><path d="M9 5l7 7-7 7" /></symbol>
      <symbol id="pt-i-kirim" viewBox="0 0 24 24"><path d="M21 3L10 14M21 3l-7 18-4-7-7-4 18-7z" /></symbol>
      <symbol id="pt-i-pena" viewBox="0 0 24 24"><path d="M4 20l4-1L19 8l-3-3L5 16l-1 4zM14 7l3 3" /></symbol>
      <symbol id="pt-i-kunci" viewBox="0 0 24 24"><rect x="5" y="11" width="14" height="10" rx="1.5" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /></symbol>
      <symbol id="pt-i-ig" viewBox="0 0 24 24"><rect x="3.5" y="3.5" width="17" height="17" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.2" cy="6.8" r=".6" /></symbol>
      <symbol id="pt-i-siaran" viewBox="0 0 24 24"><rect x="3" y="6" width="13" height="12" rx="1.5" /><path d="M16 10l5-3v10l-5-3" /></symbol>
      <symbol id="pt-i-tutup" viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18" /></symbol>
      {/* ikon titik peta */}
      <symbol id="pt-p-buku" viewBox="0 0 24 24"><path d="M4 6c3-1.5 5.5-1.5 8 0v13c-2.5-1.5-5-1.5-8 0zM20 6c-3-1.5-5.5-1.5-8 0v13c2.5-1.5 5-1.5 8 0z" /></symbol>
      <symbol id="pt-p-kopi" viewBox="0 0 24 24"><path d="M5 9h11v5a5 5 0 0 1-5 5h-1a5 5 0 0 1-5-5zM16 10h1.5a2.5 2.5 0 0 1 0 5H16M8 3c0 1.5 1.5 1.5 1.5 3M12 3c0 1.5 1.5 1.5 1.5 3" /></symbol>
      <symbol id="pt-p-cincin" viewBox="0 0 24 24"><circle cx="12" cy="14.5" r="6" /><path d="M9 5l3-2.5L15 5l-3 3.5z" /></symbol>
      <symbol id="pt-p-kastil" viewBox="0 0 24 24"><path d="M4 21V9h3v2h2V9h6v2h2V9h3v12zM10 21v-4a2 2 0 0 1 4 0v4M12 9V3l4 1.5L12 6" /></symbol>
      {/* bidak tamu */}
      <symbol id="pt-bidak" viewBox="0 0 16 20"><ellipse cx="8" cy="18.8" rx="5" ry="1.4" fill="rgba(0,0,0,.3)" /><image href="/peta-petualangan/gambar/bidak.webp" x="1.8" y="0" width="12.4" height="19.2" /></symbol>
      {/* dekorasi peta */}
      <radialGradient id="pt-g-peta" cx=".5" cy=".5" r=".53"><stop offset=".66" stopColor="#fff" /><stop offset="1" stopColor="#000" /></radialGradient>
      <mask id="pt-m-peta" maskContentUnits="userSpaceOnUse"><rect width="340" height="220" fill="url(#pt-g-peta)" /></mask>
      <symbol id="pt-peta-dekor" viewBox="0 0 340 220"><image href="/peta-petualangan/gambar/peta.webp" width="340" height="220" preserveAspectRatio="xMidYMid slice" mask="url(#pt-m-peta)" /></symbol>
    </svg>
  );
}
