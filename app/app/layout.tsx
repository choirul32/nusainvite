import Script from 'next/script';

/* Mini App: muat SDK Telegram (tersedia hanya di dalam Telegram), hormati safe area,
   dan ikuti tema terang/gelap klien. Kalau dibuka di browser biasa, SDK tidak melakukan apa-apa. */
export default function LayoutMiniApp({ children }: { children: React.ReactNode }) {
  return (
    <div style={{
      paddingTop: 'env(safe-area-inset-top)',
      paddingBottom: 'env(safe-area-inset-bottom)',
      paddingLeft: 'env(safe-area-inset-left)',
      paddingRight: 'env(safe-area-inset-right)',
      minHeight: '100dvh',
    }}>
      <Script src="https://telegram.org/js/telegram-web-app.js" strategy="beforeInteractive" />
      <Script id="tg-siap" strategy="afterInteractive">{`
        (function () {
          var tg = window.Telegram && window.Telegram.WebApp;
          if (!tg) return;
          tg.ready();
          tg.expand();
          try {
            var t = tg.themeParams || {};
            if (t.bg_color) document.body.style.background = t.bg_color;
            if (t.text_color) document.body.style.color = t.text_color;
          } catch (e) {}
        })();
      `}</Script>
      {children}
    </div>
  );
}
