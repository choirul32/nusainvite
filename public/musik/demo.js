/* Lagu demo untuk undangan mandiri di public/ (template React memakai MUSIK_DEMO di
   app/(publik)/u/_template/contoh.ts). Ganti lagunya cukup dengan menimpa demo.mp3.

   Panggil saat tamu menyentuh layar: Safari hanya mengizinkan audio yang pernah diputar di
   dalam sentuhan, padahal lagu baru terdengar setelah animasi pembuka. Karena itu lagu
   diputar sebentar tanpa suara (gain tujuan masih 0) lalu dijeda sampai main() dipanggil. */
window.laguDemo = function (ctx, tujuan) {
  var lagu = new Audio('/musik/demo.mp3'), mau = false, tunda;
  lagu.loop = true;
  ctx.createMediaElementSource(lagu).connect(tujuan);
  lagu.play().then(function () { if (!mau) { lagu.pause(); lagu.currentTime = 0; } }).catch(function () {});
  return {
    main: function () { mau = true; clearTimeout(tunda); lagu.play().catch(function () {}); },
    /* ms: waktu untuk meredup sebelum benar-benar berhenti. */
    jeda: function (ms) { mau = false; clearTimeout(tunda); tunda = setTimeout(function () { lagu.pause(); }, ms || 0); }
  };
};
