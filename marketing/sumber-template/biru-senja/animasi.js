/* Lapisan animasi tema boarding pass. Muat setelah app.js.
   Hanya membaca DOM buatan app.js, tidak mengubah logikanya. */
(function () {
  'use strict';

  var tb = document.getElementById('tb');
  var sheet = document.getElementById('sheet');
  var titik = document.getElementById('titik');
  var progres = document.getElementById('progres');
  if (!tb || !sheet || !window.UNDANGAN || !Element.prototype.animate) return;

  var tenang = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var PESAWAT = '<svg width="SZ" height="SZ" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M22 12c0-.9-.8-1.5-2-1.5h-5L9.5 2h-2l2.7 8.5H5.5L3.8 8H2.3l1.2 4-1.2 4h1.5l1.7-2.5h4.7L7.5 22h2l5.5-8.5h5c1.2 0 2-.6 2-1.5z"/></svg>';
  function pesawat(ukuran) { return PESAWAT.replace(/SZ/g, ukuran); }
  function buat(kelas, html) {
    var n = document.createElement('div');
    n.className = kelas;
    n.innerHTML = html || '';
    n.setAttribute('aria-hidden', 'true');
    return n;
  }

  /* 1. Langit di pintu masuk */
  var langit = buat('tbx-langit',
    '<i class="tbx-awan" style="top:12%"></i>' +
    '<i class="tbx-awan" style="top:68%;animation-delay:-11s"></i>' +
    '<i class="tbx-awan" style="top:84%;animation-delay:-20s;animation-duration:34s"></i>' +
    '<span class="tbx-lintas">' + pesawat(34) + '</span>');
  tb.insertBefore(langit, tb.firstChild);

  /* 2. Pesawat penunjuk halaman di atas garis progres */
  var penunjuk = buat('tbx-penunjuk', pesawat(18));
  document.getElementById('layar').appendChild(penunjuk);
  function geserPenunjuk() {
    var p = parseFloat(progres.style.width) || 0;
    penunjuk.style.left = 'calc(14px + (100% - 28px) * ' + (p / 100) + ')';
  }
  new MutationObserver(geserPenunjuk).observe(progres, { attributes: true, attributeFilter: ['style'] });
  geserPenunjuk();

  /* 3. Huruf berputar seperti papan jadwal bandara */
  function papanBandara(node, tunda) {
    if (node.dataset.jalan) return;
    var asli = node.textContent;
    var huruf = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    var langkah = 0;
    node.dataset.jalan = '1';
    setTimeout(function () {
      var t = setInterval(function () {
        langkah++;
        node.textContent = asli.split('').map(function (c, i) {
          return langkah > 6 + i * 3 ? c : huruf[Math.floor(Math.random() * 26)];
        }).join('');
        if (langkah > 6 + asli.length * 3) {
          clearInterval(t);
          node.textContent = asli;
          delete node.dataset.jalan;
        }
      }, 55);
    }, tunda);
  }

  /* 4. Cap pada tiket bila tamu sudah konfirmasi hadir */
  function pasangCap(halaman) {
    var utama = halaman.querySelector('.tb-main');
    if (!utama || utama.querySelector('.tbx-cap')) return;
    var tombol = halaman.querySelector('.tb-stub .tb-tombol');
    if (!tombol || tombol.textContent !== 'Ubah konfirmasi') return;
    utama.style.position = 'relative';
    utama.appendChild(buat('tbx-cap', 'CONFIRMED'));
  }

  /* 5. Isi halaman masuk bergantian */
  var halamanTerakhir = null;
  function mainkan() {
    if (!tb.classList.contains('tb-mulai')) return;
    var i = Array.prototype.findIndex.call(titik.children, function (t) {
      return t.getAttribute('aria-current') === 'true';
    });
    var halaman = sheet.children[i];
    if (!halaman || halaman === halamanTerakhir) return;
    if (halamanTerakhir) halamanTerakhir.classList.remove('tbx-aktif');
    halamanTerakhir = halaman;
    halaman.classList.add('tbx-aktif');
    pasangCap(halaman);
    if (tenang) return;

    var bagian = halaman.querySelectorAll(
      '.tb-body > *, .tb-strip > div, .tb-stub-isi > *, .tb-seksi-isi > *');
    Array.prototype.forEach.call(bagian, function (n, urut) {
      n.animate(
        [{ opacity: 0, transform: 'translateY(18px)' }, { opacity: 1, transform: 'none' }],
        { duration: 500, delay: 120 + urut * 70, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'backwards' });
    });
    Array.prototype.forEach.call(halaman.querySelectorAll('.tb-route-kode'), function (n, urut) {
      papanBandara(n, 350 + urut * 250);
    });
    var stub = halaman.querySelector('.tb-stub');
    if (stub) {
      stub.animate(
        [{ transform: 'translateX(46px) rotate(5deg)', opacity: 0 },
         { transform: 'translateX(-4px) rotate(-1deg)', opacity: 1, offset: .75 },
         { transform: 'none', opacity: 1 }],
        { duration: 800, delay: 400, easing: 'ease-out', fill: 'backwards' });
    }
  }
  new MutationObserver(mainkan).observe(titik, { childList: true, subtree: true, attributes: true });

  /* 6. Lepas landas saat undangan dibuka */
  var sudahTerbang = false;
  new MutationObserver(function () {
    if (sudahTerbang || !tb.classList.contains('tb-mulai')) return;
    sudahTerbang = true;
    if (!tenang) {
      var lapis = buat('tbx-takeoff', pesawat(90));
      document.body.appendChild(lapis);
      var w = window.innerWidth, h = window.innerHeight;
      lapis.firstChild.animate(
        [{ transform: 'translate(-110px,' + h * .75 + 'px) rotate(0deg) scale(.7)' },
         { transform: 'translate(' + w * .4 + 'px,' + h * .55 + 'px) rotate(-14deg) scale(1)', offset: .45 },
         { transform: 'translate(' + (w + 120) + 'px,-130px) rotate(-30deg) scale(1.8)' }],
        { duration: 1500, easing: 'ease-in', fill: 'forwards' }
      ).onfinish = function () { lapis.remove(); };
    }
    mainkan();
  }).observe(tb, { attributes: true, attributeFilter: ['class'] });

  /* 7. Angka hitung mundur membalik saat berubah */
  new MutationObserver(function (daftar) {
    if (tenang) return;
    daftar.forEach(function (m) {
      var n = m.target;
      if (n.nodeName !== 'STRONG' || !n.closest('.tb-hitung')) return;
      if (n.dataset.nilai === n.textContent) return;
      n.dataset.nilai = n.textContent;
      n.animate([{ transform: 'rotateX(90deg)' }, { transform: 'rotateX(0)' }], { duration: 300 });
    });
  }).observe(sheet, { childList: true, subtree: true });

  /* 8. Tiket miring mengikuti kursor */
  if (!tenang && window.matchMedia('(pointer: fine)').matches) {
    sheet.addEventListener('pointermove', function (e) {
      var kartu = e.target.closest('.tb-ticket');
      if (!kartu || e.buttons) return;
      var r = kartu.getBoundingClientRect();
      var x = (e.clientX - r.left) / r.width - .5;
      var y = (e.clientY - r.top) / r.height - .5;
      kartu.style.setProperty('--tb-sheen-x', ((x + .5) * 100) + '%');
      kartu.style.setProperty('--tb-sheen-y', ((y + .5) * 100) + '%');
      kartu.style.transform = 'perspective(900px) rotateY(' + x * 4 + 'deg) rotateX(' + (-y * 4) + 'deg)';
    });
    sheet.addEventListener('pointerout', function (e) {
      var kartu = e.target.closest('.tb-ticket');
      if (kartu && !kartu.contains(e.relatedTarget)) kartu.style.transform = '';
    });
  }
})();
