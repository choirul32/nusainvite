import type { NextConfig } from 'next';
/* Ekstensi .js dipakai karena berkas ini juga diimpor langsung oleh `node --test`
   (tests/keamanan.test.ts); tanpa ekstensi, loader ESM Node tidak menemukannya. */
import { PHASE_DEVELOPMENT_SERVER } from 'next/constants.js';

/* React versi pengembangan memakai eval() untuk menyusun jejak kesalahan. Tanpa
   'unsafe-eval', halaman ber-client component (mis. template Biru Senja) gagal hidrasi
   dan seluruh tombol/geseran mati saat `next dev`. Produksi tidak butuh eval, jadi
   pengecualian ini hanya berlaku di server pengembangan.

   Phase dipakai, bukan NODE_ENV: sebagian mesin menyetel NODE_ENV=production di shell,
   dan `next dev` tetap menjalankan React mode pengembangan walau begitu. */
export default function configFase(phase: string): NextConfig {
  const evalDev = phase === PHASE_DEVELOPMENT_SERVER ? " 'unsafe-eval'" : '';

  return {
    // PGlite (Postgres WASM) dan driver postgres dimuat apa adanya oleh Node, bukan di-bundle.
    serverExternalPackages: ['@electric-sql/pglite', 'postgres'],
    // Dua root layout (app/(publik), app/(admin)) tanpa layout puncak: 404 global di app/global-not-found.tsx.
    experimental: { globalNotFound: true },
    /* Berkas di public/ dilayani apa adanya; Next tidak menganggap index.html sebagai
       halaman direktori, jadi /tiket-konser/ jatuh ke /tiket-konser (404). Redirect ini
       membuat tautan pendek tetap bisa dibagikan. |
       Undangan tamu (app/[slug]/to/[token]) tidak terpengaruh. */
    async redirects() {
      return [
        { source: '/biru-senja', destination: '/demo/boarding-pass', permanent: false },
        { source: '/biru-senja/index.html', destination: '/demo/boarding-pass', permanent: false },
        { source: '/tiket-konser', destination: '/tiket-konser/index.html', permanent: false },
        { source: '/poster-tur', destination: '/demo/poster-tur', permanent: false },
        { source: '/poster-tur/index.html', destination: '/demo/poster-tur', permanent: false },
        { source: '/surat-cinta', destination: '/surat-cinta/index.html', permanent: false },
        { source: '/galeri-seni', destination: '/demo/galeri-seni', permanent: false },
        { source: '/galeri-seni/index.html', destination: '/demo/galeri-seni', permanent: false },
        { source: '/peta-petualangan', destination: '/peta-petualangan/index.html', permanent: false },
        { source: '/diorama-kertas', destination: '/demo/diorama-kertas', permanent: false },
        { source: '/diorama-kertas/index.html', destination: '/demo/diorama-kertas', permanent: false },
        { source: '/sampul-majalah', destination: '/demo/sampul-majalah', permanent: false },
        { source: '/sampul-majalah/index.html', destination: '/demo/sampul-majalah', permanent: false },
        { source: '/pagelaran-wayang', destination: '/pagelaran-wayang/index.html', permanent: false },
        { source: '/template', destination: '/#katalog', permanent: false },
        { source: '/taman-sari', destination: '/demo/taman-sari', permanent: false },
        { source: '/taman-sari/index.html', destination: '/demo/taman-sari', permanent: false },
        { source: '/rapor-cinta', destination: '/rapor-cinta/index.html', permanent: false },
        { source: '/popup-jawa', destination: '/popup-jawa/index.html', permanent: false },
        /* Galeri prototipe HTML (marketing/prototipe-html), belum terhubung ke data undangan. */
        { source: '/prototipe', destination: '/prototipe/index.html', permanent: false },
        { source: '/prototipe/:kode([a-z-]+)', destination: '/prototipe/:kode/index.html', permanent: false },
      ];
    },
    // Halaman tamu tidak boleh di-cache bersama antar tamu (token berbeda per orang).
    async headers() {
      const csp = (bingkai: string) => [
        "default-src 'self'",
        `script-src 'self' 'unsafe-inline'${evalDev} https://telegram.org`,
        "style-src 'self' 'unsafe-inline'",
        "img-src 'self' data: blob: https:",
        "connect-src 'self' https://api.telegram.org",
        "font-src 'self' data:",
        `frame-ancestors ${bingkai}`,
        "base-uri 'self'",
        "form-action 'self'",
      ].join('; ');
      return [
        { source: '/u/:path*', headers: [{ key: 'Cache-Control', value: 'private, no-store' }] },
        /* Halaman petugas berbasis link: jangan di-cache bersama antar petugas. */
        { source: '/s/:path*', headers: [{ key: 'Cache-Control', value: 'private, no-store' }] },
        /* Musik latar: boleh di-cache di browser tamu (privat) supaya lagu yang berulang tidak diunduh lagi. */
        { source: '/u/:token/musik', headers: [{ key: 'Cache-Control', value: 'private, max-age=3600' }] },
        { source: '/u/:token/foto/:n', headers: [{ key: 'Cache-Control', value: 'private, max-age=3600' }] },
        { source: '/:path*', headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains' },
          { key: 'Permissions-Policy', value: 'camera=(self), microphone=(), geolocation=()' },
          { key: 'Content-Security-Policy', value: csp("'none'") },
        ] },
        /* Web Worker alat hapus latar di dasbor. Worker memakai CSP berkasnya sendiri, jadi izin
           WebAssembly cukup di folder ini. Harus SETELAH /:path*. */
        { source: '/potong/:path*', headers: [
          { key: 'Content-Security-Policy', value: csp("'none'").replace("script-src 'self'", "script-src 'self' 'wasm-unsafe-eval'") },
          { key: 'Cache-Control', value: 'public, max-age=604800' },
        ] },
        /* Pratinjau draf admin dimuat di iframe editor dashboard (situs sendiri saja).
           Harus SETELAH /:path*: kunci kepala yang sama, entri terakhir yang berlaku. */
        { source: '/dasbor-pratinjau/:path*', headers: [
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
          { key: 'Content-Security-Policy', value: csp("'self'") },
          { key: 'Cache-Control', value: 'private, no-store' },
        ] },
        /* Demo berjalan di mockup HP landing page (iframe situs sendiri). Harus SETELAH /:path*. */
        { source: '/demo/:path*', headers: [
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
          { key: 'Content-Security-Policy', value: csp("'self'") },
        ] },
        /* Template HTML dijalankan di bingkai undangan (_template/html/bingkai.tsx). */
        { source: '/prototipe/:path*', headers: [
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
          { key: 'Content-Security-Policy', value: csp("'self'") },
        ] },
      ];
    },
  };
}
