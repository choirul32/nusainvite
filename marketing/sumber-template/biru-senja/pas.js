/* Skalakan tiap halaman agar muat tanpa gulir. Batas 0.72 supaya tetap terbaca. */
(function () {
  'use strict';
  var sheet = document.getElementById('sheet');
  var tb = document.getElementById('tb');
  var progres = document.querySelector('.tb-progres');
  function pas() {
    Array.prototype.forEach.call(sheet.children, function (hal) {
      var isi = hal.querySelector('.tb-isi');
      if (!isi) return;
      isi.style.zoom = 1;
      isi.style.maxWidth = '';
      isi.style.minHeight = '';
      if (window.innerHeight > window.innerWidth || !hal.clientHeight) return;
      var gaya = getComputedStyle(hal);
      var muat = hal.clientHeight - parseFloat(gaya.paddingTop) - parseFloat(gaya.paddingBottom);
      var z = 1;
      while (z > 0.72 && isi.getBoundingClientRect().height > muat) {
        z -= 0.02;
        isi.style.zoom = z;
        isi.style.maxWidth = (760 / z) + 'px';
      }
      /* Semua kartu setinggi layar, supaya seragam antarhalaman. */
      isi.style.minHeight = Math.floor(muat / z) + 'px';
    });
    var p = document.querySelector('.tbx-penunjuk');
    if (p && progres.offsetTop) { p.style.bottom = 'auto'; p.style.top = (progres.offsetTop - 8) + 'px'; }
  }
  function nanti() { requestAnimationFrame(pas); }
  new MutationObserver(nanti).observe(sheet, { childList: true });
  new MutationObserver(nanti).observe(tb, { attributes: true, attributeFilter: ['class'] });
  window.addEventListener('resize', nanti);
  window.addEventListener('load', nanti);
  nanti();
})();
