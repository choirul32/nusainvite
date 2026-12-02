import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Nusainvite — Undangan Boarding Pass',
  description: 'Undangan pernikahan berkonsep boarding pass, dikelola lewat Telegram.',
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
