import type { NextConfig } from 'next';

const config: NextConfig = {
  // Halaman tamu tidak boleh di-cache bersama antar tamu (token berbeda per orang).
  async headers() {
    return [
      { source: '/u/:path*', headers: [{ key: 'Cache-Control', value: 'private, no-store' }] },
      { source: '/:path*', headers: [
        { key: 'X-Content-Type-Options', value: 'nosniff' },
        { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
        { key: 'X-Frame-Options', value: 'DENY' },
      ] },
    ];
  },
};

export default config;
