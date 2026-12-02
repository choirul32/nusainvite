import type { Metadata, Viewport } from 'next';

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  themeColor: '#14233B',
};

export const metadata: Metadata = {
  title: { default: 'Nusainvite — Undangan Boarding Pass', template: '%s · Nusainvite' },
  description: 'Undangan pernikahan berkonsep boarding pass, dikelola lewat Telegram.',
  applicationName: 'Nusainvite',
  openGraph: {
    title: 'Nusainvite — Undangan Boarding Pass',
    description: 'Undangan pernikahan berkonsep boarding pass, dikelola lewat Telegram.',
    type: 'website',
    locale: 'id_ID',
    siteName: 'Nusainvite',
  },
  twitter: { card: 'summary' },
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id">
      <body style={{ margin: 0, background: '#FAF9F5', color: '#14233B', fontFamily: 'system-ui, -apple-system, sans-serif' }}>
        {children}
      </body>
    </html>
  );
}
