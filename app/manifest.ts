import type { MetadataRoute } from 'next';

/* Manifest PWA: undangan dibuka dari HP, jadi bisa dipasang ke layar utama. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Nusainvite: undangan pernikahan digital',
    short_name: 'Nusainvite',
    description: 'Undangan pernikahan yang bisa dimainkan tamu, dengan RSVP dan check-in QR.',
    start_url: '/',
    display: 'standalone',
    background_color: '#F6F7FB',
    theme_color: '#14233B',
    icons: [
      { src: '/ikon/192', sizes: '192x192', type: 'image/png', purpose: 'any' },
      { src: '/ikon/512', sizes: '512x512', type: 'image/png', purpose: 'any' },
      { src: '/ikon/512', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  };
}
