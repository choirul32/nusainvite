import Script from 'next/script';
import Pembantu from './Pembantu';

/* Mini App: muat SDK Telegram (tersedia hanya di dalam Telegram) dan hormati safe area.
   Tampilan dikunci terang: warna tema Telegram (mode gelap) sengaja tidak dipakai supaya
   nuansa boarding pass dan kontras tetap konsisten. */
export default function LayoutMiniApp({ children }: { children: React.ReactNode }) {
  return (
    <div style={{
      paddingTop: 'env(safe-area-inset-top)',
      paddingBottom: 'env(safe-area-inset-bottom)',
      paddingLeft: 'env(safe-area-inset-left)',
      paddingRight: 'env(safe-area-inset-right)',
      minHeight: '100dvh',
      colorScheme: 'light',
    }}>
      <Script src="https://telegram.org/js/telegram-web-app.js" strategy="beforeInteractive" />
      <Script id="tg-siap" strategy="afterInteractive">{`
        (function () {
          var tg = window.Telegram && window.Telegram.WebApp;
          if (!tg) return;
          tg.ready();
          tg.expand();
          try { tg.setHeaderColor && tg.setHeaderColor('#14233b'); tg.setBackgroundColor && tg.setBackgroundColor('#faf9f5'); } catch (e) {}
        })();
      `}</Script>
      <Pembantu />
      {children}
    </div>
  );
}
