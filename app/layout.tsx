import type { Metadata, Viewport } from 'next';
import './ui.css';

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  themeColor: '#14233B',
};

export const metadata: Metadata = {
  metadataBase: new URL(process.env.APP_URL || 'http://localhost:3000'),
  title: { default: 'Nusainvite — Undangan Pernikahan Digital', template: '%s · Nusainvite' },
  description: 'Undangan pernikahan digital yang dikelola lewat Telegram: tamu RSVP, check-in dengan QR, dan desain bisa dipilih sesuai acara.',
  applicationName: 'Nusainvite',
  openGraph: {
    title: 'Nusainvite — Undangan Pernikahan Digital',
    description: 'Undangan pernikahan digital yang dikelola lewat Telegram: tamu RSVP, check-in dengan QR, dan desain bisa dipilih sesuai acara.',
    type: 'website',
    locale: 'id_ID',
    siteName: 'Nusainvite',
    images: [{ url: '/og', width: 1200, height: 630, alt: 'Nusainvite — undangan pernikahan digital' }],
  },
  twitter: { card: 'summary_large_image', images: ['/og'] },
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id" suppressHydrationWarning>
      <body style={{ margin: 0, background: '#FAF9F5', color: '#14233B', fontFamily: 'system-ui, -apple-system, sans-serif' }}>
        <a href="#isi" className="nx-lompat">Lompat ke isi utama</a>
        <div id="isi" tabIndex={-1}>
          {children}
        </div>
      </body>
    </html>
  );
}
