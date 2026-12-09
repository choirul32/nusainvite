/* ============================================================
   Logika undangan "Biru Senja" — port dari:
     app/u/_template/tema-biru.tsx          (state, korsel, musik, lampu masuk)
     app/u/_template/tema-biru/layar-*.tsx  (isi tiap halaman)
     app/u/_template/tema-biru/pintu-masuk.tsx
     app/u/_template/tema-biru/korsel.tsx
     app/u/_template/tema-biru/lightbox.tsx
   Tanpa framework, tanpa build, tanpa server.
   ============================================================ */

(function () {
  'use strict';

  var D = window.UNDANGAN;
  if (!D) {
    document.body.innerHTML = '<p style="padding:24px;font:14px system-ui">data.js tidak ditemukan atau window.UNDANGAN kosong.</p>';
    return;
  }

  var acara = D.acara || {};
  var sesi = D.sesi || [];
  var tamu = D.tamu || null;
  var rsvp = {};
  var musikUrl = D.musik || null;
  /* Buku tamu mandiri: hanya di memori (tanpa backend), hilang saat halaman dimuat ulang. */
  var ucapan = Array.isArray(D.ucapan) ? D.ucapan.map(function (u) {
    return { nama: bersih(u.nama) || 'Tamu', pesan: bersih(u.pesan), waktu: u.waktu || '' };
  }) : [];
  var statusUcapan = null;

  /* Salin rsvp awal supaya perubahan tidak menimpa data asli. */
  if (tamu && tamu.rsvp) {
    Object.keys(tamu.rsvp).forEach(function (k) {
      rsvp[k] = { status: tamu.rsvp[k].status, jumlah: tamu.rsvp[k].jumlah };
    });
  }

  /* ---------- util ---------- */

  function el(tag, kelas, teks) {
    var n = document.createElement(tag);
    if (kelas) n.className = kelas;
    if (teks != null) n.textContent = teks;
    return n;
  }

  function bersih(v) { return String(v == null ? '' : v).trim(); }

  function aman(iso) {
    return String(iso || '').trim().replace(' ', 'T').replace(/([+-]\d{2})$/, '$1:00');
  }

  function formatWaktu(iso, zona) {
    var d = new Date(aman(iso));
    if (isNaN(d.getTime())) return String(iso || '');
    try {
      return new Intl.DateTimeFormat('id-ID', {
        weekday: 'short', day: 'numeric', month: 'short', year: 'numeric',
        hour: '2-digit', minute: '2-digit', timeZone: zona || 'Asia/Jakarta',
      }).format(d);
    } catch (e) { return String(iso || ''); }
  }

  function waktuDari(s) { return formatWaktu(s.mulai, s.zona || 'Asia/Jakarta'); }

  function waktuSekarang() {
    try {
      return new Intl.DateTimeFormat('id-ID', {
        day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit',
        timeZone: 'Asia/Jakarta',
      }).format(new Date());
    } catch (e) { return ''; }
  }

  function sisaWaktu(iso) {
    if (!iso) return 0;
    var t = new Date(aman(iso)).getTime();
    return isFinite(t) ? t - Date.now() : 0;
  }

  var nama = [acara.nama1, acara.nama2].filter(Boolean).join(' & ') || 'Undangan Pernikahan';
  var sesi1 = sesi[0];
  var sesi2 = sesi[1];

  /* Kode rute ala bandara: "Akad nikah" -> AKD, "Resepsi" -> RSP. */
  function kodeSesi(label) {
    var n = String(label || '').toLowerCase();
    if (n.indexOf('akad') >= 0) return 'AKD';
    if (n.indexOf('resepsi') >= 0) return 'RSP';
    var kode = String(label || '').replace(/[^A-Za-z]/g, '').slice(0, 3).toUpperCase();
    return kode || '\u2014';
  }

  function hadir() {
    return Object.keys(rsvp).some(function (k) { return rsvp[k].status === 'hadir'; });
  }

  /* ---------- ikon SVG ---------- */

  var NS = 'http://www.w3.org/2000/svg';

  function svg(jalur, opsi) {
    opsi = opsi || {};
    var size = opsi.size || 16;
    var s = document.createElementNS(NS, 'svg');
    s.setAttribute('width', size);
    s.setAttribute('height', size);
    s.setAttribute('viewBox', '0 0 24 24');
    s.setAttribute('fill', 'none');
    s.setAttribute('stroke', 'currentColor');
    s.setAttribute('stroke-width', opsi.tebal || 1.8);
    s.setAttribute('stroke-linecap', 'round');
    s.setAttribute('stroke-linejoin', 'round');
    s.setAttribute('aria-hidden', 'true');
    if (opsi.kelas) s.setAttribute('class', opsi.kelas);
    jalur.forEach(function (j) {
      var p = document.createElementNS(NS, j.tag || 'path');
      Object.keys(j.atribut || {}).forEach(function (a) {
        p.setAttribute(a, j.atribut[a]);
      });
      s.appendChild(p);
    });
    return s;
  }

  function IkonPesawat(size) {
    return svg([{ atribut: { d: 'M2 16l20-6-4 6 2 4-3-1-3 2-2-4-10-1z' } }], { size: size || 16 });
  }
  function IkonKalender() {
    return svg([
      { tag: 'rect', atribut: { x: 3, y: 5, width: 18, height: 16, rx: 2 } },
      { atribut: { d: 'M8 3v4M16 3v4M3 11h18' } },
    ], { kelas: 'tb-ikon' });
  }
  function IkonJam() {
    return svg([
      { tag: 'circle', atribut: { cx: 12, cy: 12, r: 9 } },
      { atribut: { d: 'M12 7v5l3 2' } },
    ], { kelas: 'tb-ikon' });
  }
  function IkonPin(kelas) {
    return svg([
      { atribut: { d: 'M12 21s-7-6.5-7-12a7 7 0 1 1 14 0c0 5.5-7 12-7 12z' } },
      { tag: 'circle', atribut: { cx: 12, cy: 9, r: 2.4 } },
    ], { kelas: kelas || 'tb-ikon' });
  }
  function IkonOrang(rose) {
    return svg([
      { tag: 'circle', atribut: { cx: 12, cy: 8, r: 3.4 } },
      { atribut: { d: 'M5 20c0-3.4 3.1-5.6 7-5.6s7 2.2 7 5.6' } },
    ], { kelas: rose ? 'tb-ikon tb-ikon-rose' : 'tb-ikon' });
  }
  function IkonBank(kelas) {
    return svg([
      { atribut: { d: 'M3 10l9-6 9 6' } },
      { atribut: { d: 'M5 10v9M9 10v9M15 10v9M19 10v9M3 21h18' } },
    ], { kelas: kelas || 'tb-ikon' });
  }

  /* ---------- QR contoh (deterministik, tanpa pustaka) ---------- */

  function polaQr(teks) {
    var sel = 21;
    var grid = [];
    var benih = 0;
    var i;
    for (i = 0; i < teks.length; i++) benih = (benih * 31 + teks.charCodeAt(i)) >>> 0;
    function acak() {
      benih ^= benih << 13; benih >>>= 0;
      benih ^= benih >> 17;
      benih ^= benih << 5; benih >>>= 0;
      return benih / 4294967296;
    }
    var y, x;
    for (y = 0; y < sel; y++) {
      grid[y] = [];
      for (x = 0; x < sel; x++) grid[y][x] = acak() > 0.5 ? 1 : 0;
    }
    function finder(ox, oy) {
      var dy, dx;
      for (dy = -1; dy <= 7; dy++) {
        for (dx = -1; dx <= 7; dx++) {
          var gx = ox + dx, gy = oy + dy;
          if (gx < 0 || gy < 0 || gx >= sel || gy >= sel) continue;
          var tepi = dx >= 0 && dx <= 6 && dy >= 0 && dy <= 6;
          var dalam = dx >= 2 && dx <= 4 && dy >= 2 && dy <= 4;
          grid[gy][gx] = tepi && !dalam ? 1 : 0;
        }
      }
    }
    finder(1, 1); finder(13, 1); finder(1, 13);
    return grid;
  }

  function buatQr(teks, ukuran) {
    var grid = polaQr(teks || 'nusainvite');
    var sel = grid.length;
    var s = document.createElementNS(NS, 'svg');
    s.setAttribute('viewBox', '0 0 ' + sel + ' ' + sel);
    s.setAttribute('width', ukuran);
    s.setAttribute('height', ukuran);
    s.setAttribute('role', 'img');
    s.setAttribute('aria-label', 'Kode QR boarding pass (contoh)');
    s.setAttribute('shape-rendering', 'crispEdges');
    var latar = document.createElementNS(NS, 'rect');
    latar.setAttribute('width', sel);
    latar.setAttribute('height', sel);
    latar.setAttribute('fill', '#ffffff');
    s.appendChild(latar);
    var y, x;
    for (y = 0; y < sel; y++) {
      for (x = 0; x < sel; x++) {
        if (!grid[y][x]) continue;
        var r = document.createElementNS(NS, 'rect');
        r.setAttribute('x', x);
        r.setAttribute('y', y);
        r.setAttribute('width', 1);
        r.setAttribute('height', 1);
        r.setAttribute('fill', '#004483');
        s.appendChild(r);
      }
    }
    return s;
  }

  /* ---------- pintu masuk ---------- */

  var tb = document.getElementById('tb');
  var pintu = document.getElementById('pintu');
  var sheet = document.getElementById('sheet');
  var progres = document.getElementById('progres');
  var titikWadah = document.getElementById('titik');
  var tombolMundur = document.getElementById('mundur');
  var tombolMaju = document.getElementById('maju');
  var sr = document.getElementById('sr');
  var btnKeluar = document.getElementById('keluar');
  var btnMusik = document.getElementById('musik');
  var toastEl = document.getElementById('toast');
  var lightboxEl = document.getElementById('lightbox');
  var orbA = document.getElementById('orb-a');
  var orbB = document.getElementById('orb-b');
  var audioEl = null;

  /* Langit senja progresif: opasitas mengikuti --tb-maju yang diisi gambarPosisi(). */
  (function pasangSenja() {
    var senja = el('div', 'tb-senja');
    senja.setAttribute('aria-hidden', 'true');
    senja.appendChild(el('span', 'tb-senja-bara'));
    senja.appendChild(el('span', 'tb-bintang'));
    tb.insertBefore(senja, tb.firstChild);
  })();

  var mulai = false;
  var penuhDitolak = false;
  var halamanAktif = 0;
  var geserPx = 0;
  var menarik = false;
  var lebar = 1;
  var totalHalaman = 1;
  var fotoAktif = null;
  var fotoTersedia = (acara.galeri || []).length;
  /* Pesan status RSVP disimpan di luar DOM: gambarUlang() membangun ulang halaman,
     jadi pesan yang hanya ditempel ke elemen akan hilang setelah submit. */
  var statusRsvp = null;

  function potret() { return window.innerHeight >= window.innerWidth; }

  function gambarPintu() {
    pintu.innerHTML = '';
    if (acara.fotoSampul) {
      var img = el('img', 'tb-buka-foto');
      img.src = acara.fotoSampul;
      img.alt = '';
      pintu.appendChild(img);
    }
    pintu.appendChild(el('span', 'tb-buka-eyebrow', 'Undangan pernikahan'));

    var h1 = el('h1', 'tb-display tb-buka-nama', nama);
    pintu.appendChild(h1);

    var kotakTamu = el('div', 'tb-buka-tamu');
    kotakTamu.appendChild(el('span', 'tb-kepada-label', 'Kepada'));
    kotakTamu.appendChild(el('strong', null, tamu ? tamu.nama : 'Tamu Undangan'));
    pintu.appendChild(kotakTamu);

    /* Dua langkah: (1) mendatar + layar penuh, baru (2) tombol buka. */
    var elDoc = document.documentElement;
    var bisaPenuh = !!elDoc.requestFullscreen && !penuhDitolak;
    var siap = !potret() && (!bisaPenuh || !!document.fullscreenElement);
    var aksi = el('div', 'tb-buka-aksi');
    var tombol = el('button', 'tb-tombol tb-tombol-isi tb-buka-tombol');
    tombol.type = 'button';
    tombol.appendChild(IkonPesawat(14));
    if (siap) {
      tombol.appendChild(document.createTextNode(' Buka undangan'));
      tombol.addEventListener('click', bukaUndangan);
      aksi.appendChild(tombol);
    } else if (bisaPenuh) {
      tombol.appendChild(document.createTextNode(
        document.fullscreenElement ? ' Putar HP-mu mendatar' : ' Mode mendatar & layar penuh'));
      tombol.addEventListener('click', mintaLayarPenuh);
      aksi.appendChild(tombol);
      aksi.appendChild(el('p', 'tb-buka-catatan',
        'Tombol buka undangan muncul setelah layar mendatar dan penuh.'));
    } else {
      /* iPhone dan sebagian peramban dalam aplikasi tidak mendukung layar penuh. */
      aksi.appendChild(el('p', 'tb-putar-judul', 'Putar HP-mu mendatar'));
      aksi.appendChild(el('p', 'tb-buka-catatan',
        'Matikan kunci rotasi bila layar tidak ikut berputar.'));
    }
    pintu.appendChild(aksi);
  }

  function bukaUndangan() {
    /* Idempoten: kalau sudah terbuka, jangan bangun ulang (kalau tidak, tamu
       terlempar kembali ke halaman 1 setiap kali menekan "Layar penuh"). */
    if (mulai) return;
    mulai = true;
    tb.classList.add('tb-mulai');
    btnKeluar.hidden = false;
    mulaiMusik();
    ukur();
    keHalaman(0);
  }

  /* Hanya meminta layar penuh + kunci landscape — TIDAK membuka ulang undangan,
     supaya menekan "Layar penuh" tidak melompatkan tamu kembali ke halaman 1. */
  function mintaLayarPenuh() {
    var elDoc = document.documentElement;
    var janji = elDoc.requestFullscreen ? elDoc.requestFullscreen() : Promise.reject();
    Promise.resolve(janji).then(function () {
      var o = window.screen && window.screen.orientation;
      if (o && typeof o.lock === 'function') return o.lock('landscape');
    }).catch(function () {
      /* Ditolak: jangan sampai tamu terkunci di pintu masuk. */
      if (!document.fullscreenElement) penuhDitolak = true;
      if (!mulai) gambarPintu();
      if (potret()) pesan('Putar HP-mu mendatar secara manual.');
    });
  }

  function pesan(teks) {
    toastEl.textContent = teks;
    toastEl.hidden = false;
    clearTimeout(pesan._t);
    pesan._t = setTimeout(function () { toastEl.hidden = true; }, 7000);
  }

  /* ---------- musik ---------- */

  function isiTombolMusik(jalan) {
    btnMusik.textContent = '';
    if (jalan) {
      var bars = el('span', 'tb-musik-bars');
      bars.setAttribute('aria-hidden', 'true');
      for (var i = 0; i < 3; i++) bars.appendChild(el('i'));
      btnMusik.appendChild(bars);
      btnMusik.appendChild(document.createTextNode(' Jeda'));
    } else {
      btnMusik.appendChild(document.createTextNode('\u266A Putar'));
    }
  }

  function mulaiMusik() {
    if (!audioEl) return;
    audioEl.play().then(function () {
      btnMusik.classList.add('tb-musik-aktif');
      isiTombolMusik(true);
      btnMusik.setAttribute('aria-pressed', 'true');
    }).catch(function () { /* autoplay ditolak; pengguna bisa menekan tombol */ });
  }

  function ketukMusik() {
    if (!audioEl) return;
    if (audioEl.paused) mulaiMusik();
    else {
      audioEl.pause();
      btnMusik.classList.remove('tb-musik-aktif');
      isiTombolMusik(false);
      btnMusik.setAttribute('aria-pressed', 'false');
    }
  }

  /* ---------- halaman-halaman ---------- */

  function halamanTiket() {
    var kartu = el('div', 'tb-ticket');

    var utama = el('div', 'tb-main');

    var band = el('div', 'tb-band');
    var judulBand = el('span', 'tb-band-title');
    judulBand.appendChild(IkonPesawat(16));
    judulBand.appendChild(document.createTextNode(' Wedding Boarding Pass'));
    band.appendChild(judulBand);
    band.appendChild(el('span', 'tb-band-meta', 'DIGITAL INVITATION'));
    utama.appendChild(band);

    var badan = el('div', 'tb-body');

    /* Kepada */
    var kepada = el('div', 'tb-kepada');
    var kiriKepada = el('div');
    kiriKepada.appendChild(el('div', 'tb-kepada-label', 'Kepada Yth.'));
    kiriKepada.appendChild(el('div', 'tb-kepada-nama', tamu ? tamu.nama : 'Tamu Undangan'));
    kepada.appendChild(kiriKepada);
    kepada.appendChild(el('span', 'tb-badge', (tamu && tamu.kuota ? tamu.kuota : 1) + ' orang'));
    badan.appendChild(kepada);

    /* Nama pasangan */
    var kop = el('div');
    kop.appendChild(el('div', 'tb-eyebrow', acara.tagline || 'The Wedding of'));
    var h1 = el('h1', 'tb-display tb-couple');
    h1.appendChild(document.createTextNode(nama));
    var hati = el('span', null, '\u2665');
    hati.style.color = 'var(--tb-rose)';
    hati.style.fontSize = '0.5em';
    hati.style.marginLeft = '6px';
    h1.appendChild(hati);
    kop.appendChild(h1);
    badan.appendChild(kop);

    /* Hitung mundur */
    badan.appendChild(hitungMundur(sesi1 && sesi1.mulai));

    /* Rute AKD -> RSP */
    var rute = el('div', 'tb-route');

    var kiri = el('div');
    kiri.appendChild(el('div', 'tb-route-kode', kodeSesi(sesi1 && sesi1.nama)));
    kiri.appendChild(el('div', 'tb-route-kota', (sesi1 && sesi1.nama) || 'Akad'));
    kiri.appendChild(el('div', 'tb-route-ket', '(Pemberangkatan)'));
    rute.appendChild(kiri);

    var garis = el('div', 'tb-route-garis');
    garis.appendChild(el('span', 'tb-route-dash'));
    var pesawat = el('span');
    pesawat.style.display = 'inline-flex';
    pesawat.style.color = 'var(--tb-primary-container)';
    pesawat.appendChild(IkonPesawat(15));
    garis.appendChild(pesawat);
    garis.appendChild(el('span', 'tb-route-dash'));
    rute.appendChild(garis);

    var kanan = el('div');
    kanan.style.textAlign = 'right';
    kanan.appendChild(el('div', 'tb-route-kode', kodeSesi(sesi2 && sesi2.nama)));
    kanan.appendChild(el('div', 'tb-route-kota', (sesi2 && sesi2.nama) || 'Resepsi'));
    kanan.appendChild(el('div', 'tb-route-ket', '(Tujuan: Menikah)'));
    rute.appendChild(kanan);

    badan.appendChild(rute);

    /* Info */
    var info = el('div', 'tb-info');

    info.appendChild(barisInfo(IkonKalender(), 'Hari, Tanggal',
      sesi1 ? waktuDari(sesi1) : 'Menyusul', null));

    if (sesi2) {
      info.appendChild(barisInfo(IkonJam(), 'Waktu ' + sesi2.nama, waktuDari(sesi2), null));
    }

    info.appendChild(barisInfo(
      IkonPin('tb-ikon'),
      'Gate (Lokasi Acara)',
      (sesi1 && sesi1.lokasi) || (sesi2 && sesi2.lokasi) || 'Lokasi menyusul',
      acara.kota || ''
    ));

    badan.appendChild(info);
    utama.appendChild(badan);

    /* Strip bawah */
    var strip = el('div', 'tb-strip');
    [
      ['Seat', (tamu && tamu.kategori) || 'VIP'],
      ['Class', 'Family & Friends'],
      ['Baggage', 'Doa & Restu'],
      ['In-flight', 'Jamuan Makan'],
    ].forEach(function (p) {
      var sel = el('div');
      sel.appendChild(el('div', 'tb-strip-label', p[0]));
      sel.appendChild(el('div', 'tb-strip-nilai', p[1]));
      strip.appendChild(sel);
    });
    utama.appendChild(strip);

    /* Barcode dicetak bertahap saat halaman tiket aktif. */
    var barcode = el('div', 'tb-barcode');
    barcode.setAttribute('aria-hidden', 'true');
    for (var bi = 0; bi < 34; bi++) {
      var bar = el('i');
      bar.style.setProperty('--i', String(bi));
      bar.style.width = ((bi * 5) % 3 + 1) + 'px';
      bar.style.height = (55 + ((bi * 13) % 45)) + '%';
      barcode.appendChild(bar);
    }
    utama.appendChild(barcode);

    kartu.appendChild(utama);

    /* Stub QR */
    var stub = el('aside', 'tb-stub');
    var celahAtas = el('span', 'tb-stub-celah tb-stub-celah-atas');
    celahAtas.setAttribute('aria-hidden', 'true');
    stub.appendChild(celahAtas);
    var celahBawah = el('span', 'tb-stub-celah tb-stub-celah-bawah');
    celahBawah.setAttribute('aria-hidden', 'true');
    stub.appendChild(celahBawah);

    var bandStub = el('div', 'tb-band');
    bandStub.style.padding = '9px 12px';
    var judulStub = el('span', 'tb-band-title');
    judulStub.style.fontSize = '10px';
    judulStub.appendChild(IkonPesawat(13));
    judulStub.appendChild(document.createTextNode(' Invitation Pass'));
    bandStub.appendChild(judulStub);
    stub.appendChild(bandStub);

    var isiStub = el('div', 'tb-stub-isi');

    var kotakQr = el('div', 'tb-qr');
    if (tamu && (tamu.qrUrl || tamu.qrToken)) {
      if (tamu.qrUrl) {
        var imgQr = el('img');
        imgQr.src = tamu.qrUrl;
        imgQr.alt = 'QR boarding pass ' + (tamu.nama || '');
        imgQr.width = 148;
        imgQr.height = 148;
        kotakQr.appendChild(imgQr);
      } else {
        kotakQr.appendChild(buatQr(tamu.qrToken, 148));
      }
      var cincin = el('span', 'tb-qr-cincin');
      cincin.setAttribute('aria-hidden', 'true');
      kotakQr.appendChild(cincin);
    } else {
      kotakQr.appendChild(buatQr('nusainvite', 148));
    }
    isiStub.appendChild(kotakQr);

    var badge = el('span', 'tb-badge', hadir() ? 'Scan saat masuk' : 'Scan RSVP');
    badge.style.background = 'var(--tb-secondary-container)';
    badge.style.color = 'var(--tb-primary)';
    isiStub.appendChild(badge);

    var serialTeks = hadir() && tamu
      ? 'PASS ' + String(tamu.nama).slice(0, 3).toUpperCase() + '-' + (tamu.kuota || 1)
      : 'Belum konfirmasi';
    isiStub.appendChild(el('span', 'tb-serial', serialTeks));

    var tombolRsvp = el('button', 'tb-tombol tb-tombol-isi tb-tombol-blok',
      hadir() ? 'Ubah konfirmasi' : 'Konfirmasi kehadiran');
    tombolRsvp.type = 'button';
    tombolRsvp.style.marginTop = '4px';
    tombolRsvp.addEventListener('click', function () { keHalaman(totalHalaman - 1); });
    isiStub.appendChild(tombolRsvp);

    stub.appendChild(isiStub);
    kartu.appendChild(stub);

    return kartu;
  }

  function barisInfo(ikon, label, nilai, sub) {
    var baris = el('div', 'tb-info-baris');
    baris.appendChild(ikon);
    var isi = el('div');
    isi.appendChild(el('div', 'tb-info-label', label));
    isi.appendChild(el('div', 'tb-info-nilai', nilai));
    if (sub) isi.appendChild(el('div', 'tb-info-sub', sub));
    baris.appendChild(isi);
    return baris;
  }

  var hitungTimer = null;

  /* Ganti digit hanya saat nilainya berubah supaya animasi split-flap berjalan. */
  function isiDigit(node, teks) {
    var angka = node.firstChild;
    if (!angka || angka.getAttribute('data-nilai') === teks) return;
    angka.setAttribute('data-nilai', teks);
    angka.textContent = '';
    teks.split('').forEach(function (c, i) {
      var d = el('span', 'tb-hitung-digit', c);
      d.setAttribute('data-posisi', String(i));
      angka.appendChild(d);
    });
  }

  function hitungMundur(iso) {
    var wadah = el('div');
    if (!iso) return wadah;

    var bagian = [
      { label: 'hari', node: null },
      { label: 'jam', node: null },
      { label: 'menit', node: null },
      { label: 'detik', node: null },
    ];

    var grid = el('div', 'tb-hitung');
    grid.setAttribute('role', 'timer');
    grid.setAttribute('aria-label', 'Sisa waktu menuju acara');

    bagian.forEach(function (b) {
      var sel = el('div', 'tb-hitung-sel');
      b.node = el('strong');
      var angka = el('span', 'tb-hitung-angka');
      angka.setAttribute('data-nilai', '');
      b.node.appendChild(angka);
      sel.appendChild(b.node);
      sel.appendChild(el('span', null, b.label));
      grid.appendChild(sel);
    });

    function gambar() {
      var sisa = sisaWaktu(iso);
      if (sisa <= 0) {
        grid.style.display = 'none';
        if (hitungTimer) { clearInterval(hitungTimer); hitungTimer = null; }
        return;
      }
      grid.style.display = 'grid';
      var nilai = [
        Math.floor(sisa / 86400000),
        Math.floor(sisa / 3600000) % 24,
        Math.floor(sisa / 60000) % 60,
        Math.floor(sisa / 1000) % 60,
      ];
      bagian.forEach(function (b, i) {
        isiDigit(b.node, String(nilai[i]).padStart(2, '0'));
      });
    }

    gambar();
    if (hitungTimer) clearInterval(hitungTimer);
    hitungTimer = setInterval(gambar, 1000);

    wadah.appendChild(grid);
    return wadah;
  }

  function halamanProfil() {
    var seksi = el('div', 'tb-seksi');

    var band = el('div', 'tb-band');
    var judul = el('span', 'tb-band-title');
    judul.appendChild(IkonKalender());
    judul.appendChild(document.createTextNode(' Itinerary & Profil'));
    band.appendChild(judul);
    band.appendChild(el('span', 'tb-band-meta', 'KTL \u2708 MRT'));
    seksi.appendChild(band);

    var isi = el('div', 'tb-seksi-isi');

    if (acara.quoteTeks) {
      var kutip = el('div', 'tb-kutip');
      var buka = el('span', null, '\u201C');
      buka.style.color = 'var(--tb-primary)';
      buka.style.fontSize = '22px';
      buka.style.lineHeight = '1';
      buka.setAttribute('aria-hidden', 'true');
      kutip.appendChild(buka);
      var isiKutip = el('div');
      isiKutip.appendChild(el('p', 'tb-kutip-teks', acara.quoteTeks));
      if (acara.quoteSumber) {
        isiKutip.appendChild(el('span', 'tb-kutip-sumber', '\u2014 ' + acara.quoteSumber));
      }
      kutip.appendChild(isiKutip);
      isi.appendChild(kutip);
    }

    /* Dua mempelai */
    var dua = el('div', 'tb-dua');
    [
      { profil: acara.mempelai1 || {}, cadangan: acara.nama1, rose: false },
      { profil: acara.mempelai2 || {}, cadangan: acara.nama2, rose: true },
    ].forEach(function (o) {
      var kartu = el('div', 'tb-kartu');
      if (o.profil.foto) {
        var img = el('img', 'tb-profil-foto');
        img.src = o.profil.foto;
        img.alt = 'Foto ' + (o.profil.nama || o.cadangan || 'mempelai');
        img.loading = 'lazy';
        kartu.appendChild(img);
      } else {
        kartu.appendChild(IkonOrang(o.rose));
      }
      var teks = el('div');
      teks.appendChild(el('div', 'tb-info-label',
        o.profil.label || (o.rose ? 'Mempelai Wanita' : 'Mempelai Pria')));
      teks.appendChild(el('div', 'tb-info-nilai', o.profil.nama || o.cadangan || '\u2014'));
      if (o.profil.ortu) teks.appendChild(el('div', 'tb-info-sub', o.profil.ortu));
      if (o.profil.ig) teks.appendChild(el('div', 'tb-info-sub', o.profil.ig));
      kartu.appendChild(teks);
      dua.appendChild(kartu);
    });
    isi.appendChild(dua);

    /* Sesi */
    var duaSesi = el('div', 'tb-dua');
    sesi.forEach(function (s) {
      var kartu = el('div', 'tb-kartu');
      kartu.appendChild(IkonJam());
      var teks = el('div');
      teks.appendChild(el('div', 'tb-info-label', s.nama));
      teks.appendChild(el('div', 'tb-info-nilai', waktuDari(s)));
      if (s.lokasi) teks.appendChild(el('div', 'tb-info-sub', s.lokasi));
      kartu.appendChild(teks);
      duaSesi.appendChild(kartu);
    });
    isi.appendChild(duaSesi);

    if (acara.dresscode) {
      var dc = el('p', 'tb-teks');
      dc.appendChild(document.createTextNode('Dress code: '));
      var tebal = el('strong', null, acara.dresscode);
      tebal.style.color = 'var(--tb-ink)';
      dc.appendChild(tebal);
      isi.appendChild(dc);
    }

    var aksi = el('div');
    aksi.style.display = 'flex';
    aksi.style.gap = '8px';
    aksi.style.flexWrap = 'wrap';

    if (acara.mapsUrl) {
      var peta = el('a', 'tb-tombol');
      peta.href = acara.mapsUrl;
      peta.target = '_blank';
      peta.rel = 'noopener noreferrer';
      peta.appendChild(IkonPin());
      peta.appendChild(document.createTextNode(' Buka Google Maps'));
      aksi.appendChild(peta);
    }

    var kalender = el('button', 'tb-tombol');
    kalender.type = 'button';
    kalender.appendChild(IkonKalender());
    kalender.appendChild(document.createTextNode(' Simpan ke kalender'));
    kalender.addEventListener('click', function () { unduhKalender(nama, sesi); });
    aksi.appendChild(kalender);

    isi.appendChild(aksi);
    seksi.appendChild(isi);
    return seksi;
  }

  function unduhKalender(namaAcara, daftarSesi) {
    function fmt(d) {
      return d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
    }
    function esc(t) { return String(t).replace(/([,;\\])/g, '\\$1').replace(/\n/g, '\\n'); }
    var baris = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Nusainvite//ID', 'CALSCALE:GREGORIAN'];
    daftarSesi.forEach(function (s) {
      var awal = new Date(aman(s.mulai));
      if (isNaN(awal.getTime())) return;
      var akhir = new Date(awal.getTime() + 3 * 3600000);
      baris.push(
        'BEGIN:VEVENT',
        'UID:' + s.id + '@nusainvite',
        'DTSTAMP:' + fmt(new Date()),
        'DTSTART:' + fmt(awal),
        'DTEND:' + fmt(akhir),
        'SUMMARY:' + esc(s.nama + ' \u2014 ' + namaAcara),
        'LOCATION:' + esc(s.lokasi || ''),
        'END:VEVENT'
      );
    });
    baris.push('END:VCALENDAR');
    var blob = new Blob([baris.join('\r\n')], { type: 'text/calendar;charset=utf-8' });
    var url = URL.createObjectURL(blob);
    var a = el('a');
    a.href = url;
    a.download = 'undangan.ics';
    a.click();
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
  }

  function halamanKisah() {
    var seksi = el('div', 'tb-seksi');

    var band = el('div', 'tb-band');
    band.appendChild(el('span', 'tb-band-title', 'Flight Log \u00b7 Kisah Cinta & Galeri'));
    var kisah = acara.kisah || [];
    var meta = (kisah[0] && kisah[0].tahun) || '';
    if (kisah.length > 1) meta += ' \u2708 ' + kisah[kisah.length - 1].tahun;
    band.appendChild(el('span', 'tb-band-meta', meta));
    seksi.appendChild(band);

    var isi = el('div', 'tb-seksi-isi');

    if (kisah.length > 0) {
      var ol = el('ol', 'tb-timeline');
      kisah.forEach(function (k, i) {
        var li = el('li', 'tb-timeline-item');
        var titik = el('span', 'tb-timeline-titik');
        titik.setAttribute('aria-hidden', 'true');
        li.appendChild(titik);
        var kotak = el('div', 'tb-timeline-isi');
        kotak.appendChild(el('div', 'tb-timeline-tahun', k.tahun || ''));
        kotak.appendChild(el('div', 'tb-info-nilai', k.judul || ''));
        if (k.teks) {
          var p = el('p', 'tb-teks', k.teks);
          p.style.fontSize = '11.5px';
          p.style.marginTop = '2px';
          kotak.appendChild(p);
        }
        li.appendChild(kotak);
        ol.appendChild(li);
      });
      isi.appendChild(ol);
    }

    var galeri = acara.galeri || [];
    var ket = acara.galeriKeterangan || [];
    if (galeri.length > 0) {
      var grid = el('div', 'tb-galeri');
      galeri.forEach(function (src, i) {
        var fig = el('figure');
        var tombol = el('button', 'tb-foto');
        tombol.type = 'button';
        tombol.setAttribute('aria-label', 'Perbesar: ' + (ket[i] || 'Momen ' + (i + 1)));
        var img = el('img');
        img.src = src;
        img.alt = ket[i] || 'Momen ' + (i + 1);
        img.loading = 'lazy';
        img.decoding = 'async';
        tombol.appendChild(img);
        tombol.addEventListener('click', function () { bukaLightbox(i); });
        fig.appendChild(tombol);
        fig.appendChild(el('figcaption', null, ket[i] || 'Momen ' + (i + 1)));
        grid.appendChild(fig);
      });
      isi.appendChild(grid);
    }

    if (acara.quotePenutup) {
      var tutup = el('p', 'tb-display', '\u201C' + acara.quotePenutup + '\u201D');
      tutup.style.fontStyle = 'italic';
      tutup.style.fontSize = '17px';
      tutup.style.color = 'var(--tb-primary)';
      tutup.style.margin = '0';
      tutup.style.textAlign = 'center';
      isi.appendChild(tutup);
    }

    seksi.appendChild(isi);
    return seksi;
  }

  function halamanLokasi() {
    var seksi = el('div', 'tb-seksi');

    var band = el('div', 'tb-band');
    band.appendChild(el('span', 'tb-band-title', 'Panduan Lokasi & Protokol'));
    band.appendChild(el('span', 'tb-band-meta', 'GATE KTL'));
    seksi.appendChild(band);

    var isi = el('div', 'tb-seksi-isi');

    var kartuLokasi = el('div', 'tb-kartu');
    kartuLokasi.style.flexDirection = 'column';
    kartuLokasi.style.gap = '6px';

    var kepala = el('div');
    kepala.style.display = 'flex';
    kepala.style.alignItems = 'center';
    kepala.style.justifyContent = 'space-between';
    kepala.style.width = '100%';
    kepala.appendChild(el('span', 'tb-info-label', 'Lokasi Acara & Akses Gate'));
    kepala.appendChild(IkonPin());
    kartuLokasi.appendChild(kepala);

    sesi.forEach(function (s) {
      var p = el('p', 'tb-teks');
      p.style.fontSize = '12px';
      var tebal = el('strong', null, s.nama + ':');
      tebal.style.color = 'var(--tb-ink)';
      p.appendChild(tebal);
      p.appendChild(document.createTextNode(' ' + (s.lokasi || 'menyusul')));
      kartuLokasi.appendChild(p);
    });

    if (acara.mapsUrl) {
      var rute = el('a', 'tb-tombol tb-tombol-isi');
      rute.href = acara.mapsUrl;
      rute.target = '_blank';
      rute.rel = 'noopener noreferrer';
      rute.style.alignSelf = 'flex-start';
      rute.style.marginTop = '4px';
      rute.appendChild(IkonPin());
      rute.appendChild(document.createTextNode(' Buka Rute Google Maps'));
      kartuLokasi.appendChild(rute);
    }
    isi.appendChild(kartuLokasi);

    if (acara.protokol) {
      var kartuProtokol = el('div', 'tb-kartu');
      kartuProtokol.appendChild(IkonOrang(false));
      var isiProtokol = el('div');
      isiProtokol.appendChild(el('div', 'tb-info-label', 'Catatan & Protokol Tamu'));
      var pProtokol = el('p', 'tb-teks', acara.protokol);
      pProtokol.style.fontSize = '12px';
      isiProtokol.appendChild(pProtokol);
      kartuProtokol.appendChild(isiProtokol);
      isi.appendChild(kartuProtokol);
    }

    if ((acara.turut || []).length > 0) {
      var kartuTurut = el('div', 'tb-kartu');
      kartuTurut.style.flexDirection = 'column';
      kartuTurut.style.gap = '6px';
      kartuTurut.appendChild(el('div', 'tb-info-label', 'Turut Mengundang'));
      var ul = el('ul', 'tb-turut');
      acara.turut.forEach(function (t) {
        ul.appendChild(el('li', null, t));
      });
      kartuTurut.appendChild(ul);
      isi.appendChild(kartuTurut);
    }

    if (acara.liveUrl) {
      var kartuLive = el('div', 'tb-kartu tb-media');
      var kiriLive = el('div');
      kiriLive.appendChild(el('div', 'tb-info-label', 'Live Flight'));
      kiriLive.appendChild(el('div', 'tb-info-nilai', 'Siaran langsung akad'));
      var pLive = el('p', 'tb-teks',
        'Bagi yang berhalangan hadir, silakan bergabung lewat YouTube.');
      pLive.style.fontSize = '11.5px';
      kiriLive.appendChild(pLive);
      kartuLive.appendChild(kiriLive);
      var tombolLive = el('a', 'tb-tombol tb-tombol-isi', 'Tonton Live');
      tombolLive.href = acara.liveUrl;
      tombolLive.target = '_blank';
      tombolLive.rel = 'noopener noreferrer';
      kartuLive.appendChild(tombolLive);
      isi.appendChild(kartuLive);
    }

    if (acara.parkir) {
      var pParkir = el('p', 'tb-teks', acara.parkir);
      pParkir.style.fontSize = '11.5px';
      isi.appendChild(pParkir);
    }

    seksi.appendChild(isi);
    return seksi;
  }

  function halamanAmplop() {
    var seksi = el('div', 'tb-seksi');

    var band = el('div', 'tb-band');
    var judul = el('span', 'tb-band-title');
    judul.appendChild(IkonBank());
    judul.appendChild(document.createTextNode(' Amplop Digital'));
    band.appendChild(judul);
    band.appendChild(el('span', 'tb-band-meta', 'TANDA KASIH'));
    seksi.appendChild(band);

    var isi = el('div', 'tb-seksi-isi');

    var r = acara.rekening;
    if (r && (r.bank || r.nomor)) {
      var rek = el('div', 'tb-rekening');
      rek.appendChild(el('div', 'tb-info-label', 'Transfer Bank'));
      rek.appendChild(el('div', 'tb-info-nilai', r.bank || ''));
      rek.appendChild(el('div', 'tb-rekening-nomor', r.nomor || ''));

      var salin = el('button', 'tb-tombol tb-salin', 'Salin nomor');
      salin.type = 'button';
      salin.addEventListener('click', function () { salinRekening(r.nomor, salin); });
      rek.appendChild(salin);

      if (r.atasNama) rek.appendChild(el('div', 'tb-info-sub', 'a.n. ' + r.atasNama));
      isi.appendChild(rek);
    }

    if (acara.kadoAlamat) {
      var kartu = el('div', 'tb-kartu');
      kartu.appendChild(IkonPin());
      var isiKado = el('div');
      isiKado.appendChild(el('div', 'tb-info-label', 'Kirim Kado Fisik'));
      isiKado.appendChild(el('div', 'tb-info-sub', acara.kadoAlamat));
      kartu.appendChild(isiKado);
      isi.appendChild(kartu);
    }

    isi.appendChild(el('p', 'tb-teks',
      'Kehadiran dan doa restu Anda adalah hadiah terindah bagi kami.'));

    seksi.appendChild(isi);
    return seksi;
  }

  function salinRekening(teks, tombol) {
    function berhasil() {
      tombol.textContent = '\u2713 Tersalin';
      setTimeout(function () { tombol.textContent = 'Salin nomor'; }, 2000);
    }

    /* Fallback untuk konteks yang memblokir Clipboard API (umum saat dibuka
       lewat file://), supaya tombol tetap berguna tanpa server. */
    function salinManual() {
      var area = el('textarea');
      area.value = teks;
      area.setAttribute('readonly', '');
      area.style.position = 'fixed';
      area.style.top = '-1000px';
      document.body.appendChild(area);
      area.select();
      var ok = false;
      try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
      area.remove();
      if (ok) berhasil();
      else pesan('Tidak bisa menyalin otomatis \u2014 tekan lama nomornya.');
    }

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(teks).then(berhasil).catch(salinManual);
    } else {
      salinManual();
    }
  }

  function halamanUcapan() {
    var seksi = el('div', 'tb-seksi');

    var band = el('div', 'tb-band');
    var judul = el('span', 'tb-band-title');
    judul.appendChild(IkonPesawat(13));
    judul.appendChild(document.createTextNode(' Buku Tamu \u00b7 Ucapan & Doa'));
    band.appendChild(judul);
    band.appendChild(el('span', 'tb-band-meta', 'GUESTBOOK' + (ucapan.length ? ' \u00b7 ' + ucapan.length : '')));
    seksi.appendChild(band);

    var isi = el('div', 'tb-seksi-isi');

    var pesanEl = null;
    if (statusUcapan) {
      pesanEl = el('div', statusUcapan.ok ? 'tb-pesan-ok' : 'tb-pesan-err',
        (statusUcapan.ok ? '\u2713 ' : '') + statusUcapan.teks);
      pesanEl.setAttribute('role', 'status');
      isi.appendChild(pesanEl);
    }

    if (tamu) {
      var form = el('form');
      form.style.display = 'grid';
      form.style.gap = '8px';

      var label = el('label', 'tb-info-label', 'Ucapan Anda');
      label.setAttribute('for', 'tb-pesan-ucapan');
      form.appendChild(label);

      var isian = el('textarea', 'tb-isian');
      isian.id = 'tb-pesan-ucapan';
      isian.name = 'pesan';
      isian.rows = 3;
      isian.maxLength = 500;
      isian.required = true;
      isian.placeholder = 'Tulis ucapan untuk ' + (acara.nama1 || '') + ' & ' + (acara.nama2 || '') + '\u2026';
      form.appendChild(isian);

      var aksi = el('div', 'tb-ucapan-aksi');
      var kirim = el('button', 'tb-tombol tb-tombol-isi', 'Kirim ucapan');
      kirim.type = 'submit';
      kirim.setAttribute('aria-disabled', 'true');
      aksi.appendChild(kirim);
      aksi.appendChild(el('span', 'tb-teks', 'Terkirim sebagai ' + tamu.nama + '.'));
      var hitung = el('span', 'tb-teks tb-hitung-pesan', '0/500');
      hitung.setAttribute('aria-hidden', 'true');
      aksi.appendChild(hitung);
      form.appendChild(aksi);

      isian.addEventListener('input', function () {
        hitung.textContent = isian.value.length + '/500';
        kirim.setAttribute('aria-disabled', isian.value.trim() ? 'false' : 'true');
        if (pesanEl) {
          pesanEl.remove();
          pesanEl = null;
          statusUcapan = null;
        }
      });

      form.addEventListener('submit', function (e) {
        e.preventDefault();
        var teks = bersih(isian.value);
        if (!teks) return;
        ucapan.unshift({ nama: tamu.nama, pesan: teks, waktu: waktuSekarang() });
        statusUcapan = { ok: true, teks: 'Ucapan terkirim. Terima kasih!' };
        if (navigator.vibrate) navigator.vibrate(20);
        var posisi = halamanAktif;
        gambarUlang();
        keHalaman(posisi);
      });

      isi.appendChild(form);
    } else {
      isi.appendChild(el('p', 'tb-teks', 'Ucapan hanya bisa dikirim lewat tautan pribadi yang dikirim tuan rumah.'));
    }

    if (ucapan.length > 0) {
      var daftar = el('div', 'tb-ucapan-daftar');
      ucapan.forEach(function (u, i) {
        var item = el('article', 'tb-ucapan-item' + (i === 0 && statusUcapan && statusUcapan.ok ? ' tb-ucapan-baru' : ''));
        var kepala = el('div', 'tb-ucapan-kepala');
        kepala.appendChild(el('span', 'tb-ucapan-nama', u.nama));
        kepala.appendChild(el('span', null, u.waktu));
        item.appendChild(kepala);
        item.appendChild(el('p', 'tb-ucapan-teks', u.pesan));
        daftar.appendChild(item);
      });
      isi.appendChild(daftar);
    } else {
      isi.appendChild(el('p', 'tb-teks', 'Jadilah yang pertama menulis ucapan.'));
    }

    var kaki = el('footer', 'tb-kaki');
    kaki.appendChild(document.createTextNode('Nusainvite \u00b7 '));
    var privasi = el('a', null, 'Kebijakan privasi');
    privasi.href = '/privasi';
    kaki.appendChild(privasi);
    isi.appendChild(kaki);

    seksi.appendChild(isi);
    return seksi;
  }

  function halamanRsvp() {
    var seksi = el('div', 'tb-seksi');

    var band = el('div', 'tb-band');
    band.appendChild(el('span', 'tb-band-title', 'Check-in & Konfirmasi RSVP'));
    var badge = el('span', 'tb-badge', (tamu && tamu.kategori) || 'VIP');
    badge.style.background = 'var(--tb-primary)';
    badge.style.color = '#fff';
    band.appendChild(badge);
    seksi.appendChild(band);

    var isi = el('div', 'tb-seksi-isi');

    var pesanWadah = el('div');
    if (statusRsvp) {
      var awal = el('div', 'tb-pesan-ok', '\u2713 ' + statusRsvp);
      awal.setAttribute('role', 'status');
      pesanWadah.appendChild(awal);
    }
    isi.appendChild(pesanWadah);

    if (tamu) {
      var form = el('form');
      sesi.forEach(function (s) {
        var r = rsvp[s.id];
        var fs = el('fieldset', 'tb-fieldset');
        fs.appendChild(el('legend', null, s.nama + ' \u00b7 ' + waktuDari(s)));

        var labHadir = el('label', 'tb-radio');
        var rHadir = el('input');
        rHadir.type = 'radio';
        rHadir.name = 'status_' + s.id;
        rHadir.value = 'hadir';
        rHadir.checked = !!(r && r.status === 'hadir');
        labHadir.appendChild(rHadir);
        labHadir.appendChild(document.createTextNode(' Hadir'));
        fs.appendChild(labHadir);

        var labTidak = el('label', 'tb-radio');
        var rTidak = el('input');
        rTidak.type = 'radio';
        rTidak.name = 'status_' + s.id;
        rTidak.value = 'tidak';
        rTidak.checked = !!(r && r.status === 'tidak');
        labTidak.appendChild(rTidak);
        labTidak.appendChild(document.createTextNode(' Berhalangan'));
        fs.appendChild(labTidak);

        var labJumlah = el('label', 'tb-radio');
        labJumlah.style.justifyContent = 'space-between';
        labJumlah.appendChild(el('span', null, 'Jumlah orang'));

        var select = el('select', 'tb-select');
        var kuota = Math.max(1, (tamu && tamu.kuota) || 1);
        for (var n = 1; n <= kuota; n++) {
          var opt = el('option', null, String(n));
          opt.value = String(n);
          select.appendChild(opt);
        }
        select.value = String((r && r.jumlah) || Math.min(2, kuota));
        s._select = select;
        labJumlah.appendChild(select);
        fs.appendChild(labJumlah);

        form.appendChild(fs);
      });

      var kirim = el('button', 'tb-tombol tb-tombol-isi tb-tombol-blok', 'Kirim konfirmasi');
      kirim.type = 'submit';
      kirim.style.padding = '13px 16px';
      kirim.style.fontSize = '13px';
      form.appendChild(kirim);

      if (acara.batasRsvpTeks) {
        var batas = el('p', 'tb-teks', 'Bisa diubah sampai ' + acara.batasRsvpTeks + '.');
        batas.style.marginTop = '8px';
        form.appendChild(batas);
      }

      form.addEventListener('submit', function (e) {
        e.preventDefault();
        sesi.forEach(function (s) {
          var dipilih = form.querySelector('input[name="status_' + s.id + '"]:checked');
          if (!dipilih) { delete rsvp[s.id]; return; }
          rsvp[s.id] = {
            status: dipilih.value,
            jumlah: dipilih.value === 'tidak'
              ? 0
              : parseInt(s._select ? s._select.value : '1', 10) || 1,
          };
        });
        pesanWadah.innerHTML = '';
        var ok = el('div', 'tb-pesan-ok', '\u2713 RSVP tersimpan. Terima kasih!');
        ok.setAttribute('role', 'status');
        pesanWadah.appendChild(ok);
        confetti();
        statusRsvp = 'RSVP tersimpan. Terima kasih!';
        /* Halaman tiket menampilkan "Scan saat masuk" & serial setelah hadir,
           jadi seluruh korsel perlu dibangun ulang. */
        var posisi = halamanAktif;
        gambarUlang();
        keHalaman(posisi);
      });

      isi.appendChild(form);
    } else {
      var kunci = el('div', 'tb-pesan-err',
        'Batas ubah RSVP sudah lewat atau tautan ini bukan tautan pribadi. Hubungi panitia untuk perubahan.');
      kunci.style.background = '#fcecc8';
      kunci.style.borderColor = '#f0dca6';
      kunci.style.color = '#8a6109';
      isi.appendChild(kunci);
    }

    if (tamu && (tamu.qrUrl || tamu.qrToken)) {
      var kotak = el('div');
      kotak.style.display = 'flex';
      kotak.style.gap = '12px';
      kotak.style.alignItems = 'center';
      kotak.style.background = 'var(--tb-low)';
      kotak.style.border = '1px solid var(--tb-secondary-container)';
      kotak.style.borderRadius = '14px';
      kotak.style.padding = '12px';

      var bingkaiQr = el('div', 'tb-qr');
      bingkaiQr.style.padding = '6px';
      if (tamu.qrUrl) {
        var imgQr = el('img');
        imgQr.src = tamu.qrUrl;
        imgQr.alt = 'QR boarding pass ' + (tamu.nama || '');
        imgQr.width = 96;
        imgQr.height = 96;
        imgQr.style.width = '96px';
        imgQr.style.height = '96px';
        bingkaiQr.appendChild(imgQr);
      } else {
        var qrKecil = buatQr(tamu.qrToken, 96);
        qrKecil.style.width = '96px';
        qrKecil.style.height = '96px';
        bingkaiQr.appendChild(qrKecil);
      }
      kotak.appendChild(bingkaiQr);

      var teks = el('div');
      teks.appendChild(el('div', 'tb-info-label', 'Boarding pass'));
      teks.appendChild(el('div', 'tb-info-nilai', 'Tunjukkan QR ini di meja registrasi.'));
      teks.appendChild(el('div', 'tb-info-sub', 'Satu tamu hanya bisa check-in sekali per sesi.'));
      kotak.appendChild(teks);
      isi.appendChild(kotak);
    }

    var privasi = el('p', 'tb-teks',
      'Data kamu dipakai hanya untuk undangan dan check-in, dan bisa diminta dihapus ke panitia.');
    privasi.style.fontSize = '11px';
    isi.appendChild(privasi);

    var kaki = el('footer', 'tb-kaki', 'Nusainvite \u00b7 Template Biru Senja');
    isi.appendChild(kaki);

    seksi.appendChild(isi);
    return seksi;
  }

  /* ---------- confetti ---------- */

  function confetti() {
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var warna = ['#004483', '#e0527a', '#f0b429', '#2e9e5b', '#7aa7e0'];
    var lapisan = el('div', 'tb-confetti');
    lapisan.setAttribute('aria-hidden', 'true');
    for (var i = 0; i < 40; i++) {
      var p = el('span');
      p.style.left = ((i * 97) % 100) + '%';
      if (i % 4 === 0) {
        p.className = 'tb-confetti-pesawat';
        p.style.background = '#f4f8ff';
      } else {
        p.style.background = warna[i % warna.length];
      }
      p.style.animationDuration = (0.9 + ((i * 37) % 10) / 10 + 1.3) + 's';
      p.style.animationDelay = (((i * 13) % 6) / 10) + 's';
      lapisan.appendChild(p);
    }
    document.body.appendChild(lapisan);
    setTimeout(function () { lapisan.remove(); }, 4000);
  }

  /* ---------- lightbox ---------- */

  function bukaLightbox(i) {
    fotoAktif = i;
    gambarLightbox();
    lightboxEl.hidden = false;
  }

  function tutupLightbox() {
    fotoAktif = null;
    lightboxEl.hidden = true;
    lightboxEl.innerHTML = '';
  }

  function geserLightbox(arah) {
    if (fotoAktif === null) return;
    fotoAktif = (fotoAktif + arah + fotoTersedia) % fotoTersedia;
    gambarLightbox();
  }

  function gambarLightbox() {
    var galeri = acara.galeri || [];
    var ket = acara.galeriKeterangan || [];
    lightboxEl.innerHTML = '';

    var tutup = el('button', 'tb-lightbox-tutup', '\u2715');
    tutup.type = 'button';
    tutup.setAttribute('aria-label', 'Tutup');
    tutup.addEventListener('click', tutupLightbox);
    lightboxEl.appendChild(tutup);

    if (fotoTersedia > 1) {
      var kiri = el('button', 'tb-lightbox-panah tb-lightbox-kiri', '\u2039');
      kiri.type = 'button';
      kiri.setAttribute('aria-label', 'Foto sebelumnya');
      kiri.addEventListener('click', function (e) { e.stopPropagation(); geserLightbox(-1); });
      lightboxEl.appendChild(kiri);
    }

    var fig = el('figure', 'tb-lightbox-foto');
    var img = el('img');
    img.src = galeri[fotoAktif];
    img.alt = ket[fotoAktif] || 'Momen ' + (fotoAktif + 1);
    fig.appendChild(img);
    fig.appendChild(el('figcaption', null,
      (ket[fotoAktif] || 'Momen ' + (fotoAktif + 1)) + ' \u00b7 ' + (fotoAktif + 1) + '/' + fotoTersedia));
    fig.addEventListener('click', function (e) { e.stopPropagation(); });
    lightboxEl.appendChild(fig);

    if (fotoTersedia > 1) {
      var kanan = el('button', 'tb-lightbox-panah tb-lightbox-kanan', '\u203A');
      kanan.type = 'button';
      kanan.setAttribute('aria-label', 'Foto berikutnya');
      kanan.addEventListener('click', function (e) { e.stopPropagation(); geserLightbox(1); });
      lightboxEl.appendChild(kanan);
    }
  }

  lightboxEl.addEventListener('click', tutupLightbox);

  /* ---------- korsel ---------- */

  var DAFTAR = [];

  /* Stempel besar di latar tiap halaman. */
  var STEMPEL = {
    tiket: 'BOARDING PASS',
    profil: 'ITINERARY',
    kisah: 'APPROVED',
    lokasi: 'GATE',
    amplop: 'TANDA KASIH',
    rsvp: 'CHECK-IN',
    ucapan: 'POSTCARD',
  };

  function susunHalaman() {
    var daftar = [];
    var adaProfil = Boolean(acara.quoteTeks || (acara.mempelai1 && acara.mempelai1.nama) || (acara.mempelai2 && acara.mempelai2.nama));
    var adaKisah = (acara.kisah || []).length > 0 || (acara.galeri || []).length > 0;
    var adaAmplop = Boolean(acara.rekening || acara.kadoAlamat);

    daftar.push({ kunci: 'tiket', judul: 'Boarding pass', gambar: halamanTiket });
    if (adaProfil) daftar.push({ kunci: 'profil', judul: 'Itinerary & profil', gambar: halamanProfil });
    if (adaKisah) daftar.push({ kunci: 'kisah', judul: 'Kisah & galeri', gambar: halamanKisah });
    daftar.push({ kunci: 'lokasi', judul: 'Lokasi & protokol', gambar: halamanLokasi });
    if (adaAmplop) daftar.push({ kunci: 'amplop', judul: 'Amplop digital', gambar: halamanAmplop });
    daftar.push({ kunci: 'rsvp', judul: 'Konfirmasi RSVP', gambar: halamanRsvp });
    daftar.push({ kunci: 'ucapan', judul: 'Ucapan & doa', gambar: halamanUcapan });
    return daftar;
  }

  function gambarUlang() {
    if (hitungTimer) { clearInterval(hitungTimer); hitungTimer = null; }

    DAFTAR = susunHalaman();
    totalHalaman = DAFTAR.length;
    var target = Math.max(0, Math.min(halamanAktif, totalHalaman - 1));

    sheet.innerHTML = '';
    DAFTAR.forEach(function (h, i) {
      var seksi = el('section', 'tb-halaman');
      seksi.setAttribute('role', 'group');
      seksi.setAttribute('aria-roledescription', 'halaman');
      seksi.setAttribute('aria-label', (i + 1) + ' dari ' + totalHalaman + ': ' + h.judul);
      if (STEMPEL[h.kunci]) seksi.appendChild(el('span', 'tb-stempel', STEMPEL[h.kunci]));
      var isi = el('div', 'tb-isi');
      isi.appendChild(h.gambar());
      seksi.appendChild(isi);
      sheet.appendChild(seksi);
    });

    titikWadah.innerHTML = '';
    DAFTAR.forEach(function (h, i) {
      var t = el('button', 'tb-titik');
      t.type = 'button';
      t.setAttribute('aria-label', 'Halaman ' + (i + 1) + ': ' + h.judul);
      t.setAttribute('aria-current', i === target ? 'true' : 'false');
      t.addEventListener('click', function () { keHalaman(i); });
      titikWadah.appendChild(t);
    });

    sheet.setAttribute('aria-label', 'Undangan ' + nama);
    keHalaman(target, true);
  }

  function keHalaman(i, langsung) {
    var target = Math.max(0, Math.min(i, totalHalaman - 1));
    halamanAktif = target;
    geserPx = 0;
    gambarPosisi(langsung);
  }

  function gambarPosisi(langsung) {
    sheet.style.transition = (langsung || menarik)
      ? 'none'
      : 'transform 560ms cubic-bezier(0.22, 1, 0.36, 1)';
    sheet.style.transform = 'translate3d(calc(' + (-halamanAktif * 100) + '% + ' + geserPx + 'px), 0, 0)';

    var titik = titikWadah.children;
    for (var t = 0; t < titik.length; t++) {
      titik[t].setAttribute('aria-current', t === halamanAktif ? 'true' : 'false');
    }

    /* Halaman aktif: stempel & animasi hanya berjalan di halaman ini. */
    for (var s = 0; s < sheet.children.length; s++) {
      var hal = sheet.children[s];
      hal.classList.toggle('tbx-aktif', s === halamanAktif);
      hal.setAttribute('aria-hidden', s === halamanAktif ? 'false' : 'true');
      hal.inert = s !== halamanAktif;
    }

    tombolMundur.disabled = halamanAktif === 0;
    tombolMaju.disabled = halamanAktif >= totalHalaman - 1;

    var posisi = (halamanAktif + (-geserPx / lebar)) / Math.max(1, totalHalaman - 1);
    tb.style.setProperty('--tb-maju', String(posisi));
    progres.style.width = Math.min(100, Math.max(4, posisi * 100)) + '%';

    if (orbA) orbA.style.transform = 'translate3d(' + (geserPx * -0.08) + 'px, 0, 0)';
    if (orbB) orbB.style.transform = 'translate3d(' + (geserPx * 0.12) + 'px, 0, 0)';

    sr.textContent = DAFTAR[halamanAktif]
      ? 'Halaman ' + (halamanAktif + 1) + ' dari ' + totalHalaman + ': ' + DAFTAR[halamanAktif].judul
      : '';
  }

  function ukur() {
    lebar = sheet.clientWidth || 1;
  }

  /* Geser dengan jari: kunci arah dulu supaya gulir tegak tetap enak. */
  var mulaiSentuh = null;
  var arah = null;

  sheet.addEventListener('pointerdown', function (e) {
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (e.target.closest('button, a, input, select, textarea, label')) return;
    mulaiSentuh = { x: e.clientX, y: e.clientY };
    arah = null;
  });

  sheet.addEventListener('pointermove', function (e) {
    if (!mulaiSentuh) return;
    var dx = e.clientX - mulaiSentuh.x;
    var dy = e.clientY - mulaiSentuh.y;
    if (!arah && (Math.abs(dx) > 8 || Math.abs(dy) > 8)) {
      arah = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y';
      if (arah === 'x') {
        menarik = true;
        sheet.classList.add('tb-sheet-tarik');
        if (sheet.setPointerCapture) sheet.setPointerCapture(e.pointerId);
      }
    }
    if (arah !== 'x') return;
    var diAwal = halamanAktif === 0 && dx > 0;
    var diAkhir = halamanAktif === totalHalaman - 1 && dx < 0;
    geserPx = (diAwal || diAkhir) ? dx * 0.28 : dx;
    gambarPosisi(true);
  });

  function lepasGeser(e) {
    if (!mulaiSentuh) return;
    var dx = e.clientX - mulaiSentuh.x;
    var horizontal = arah === 'x';
    mulaiSentuh = null;
    arah = null;
    menarik = false;
    sheet.classList.remove('tb-sheet-tarik');
    geserPx = 0;

    if (!horizontal) { gambarPosisi(true); return; }

    var target = halamanAktif;
    if (dx < -lebar * 0.18) target += 1;
    else if (dx > lebar * 0.18) target -= 1;
    keHalaman(target);
  }

  sheet.addEventListener('pointerup', lepasGeser);
  sheet.addEventListener('pointercancel', lepasGeser);

  tombolMundur.addEventListener('click', function () { keHalaman(halamanAktif - 1); });
  tombolMaju.addEventListener('click', function () { keHalaman(halamanAktif + 1); });

  sheet.addEventListener('keydown', function (e) {
    if (!lightboxEl.hidden) return;
    if (e.key === 'ArrowRight') { e.preventDefault(); keHalaman(halamanAktif + 1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); keHalaman(halamanAktif - 1); }
  });

  window.addEventListener('keydown', function (e) {
    if (!lightboxEl.hidden) {
      if (e.key === 'Escape') tutupLightbox();
      if (e.key === 'ArrowRight') { e.preventDefault(); geserLightbox(1); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); geserLightbox(-1); }
    }
  });

  window.addEventListener('resize', function () {
    ukur();
    if (!mulai) gambarPintu();
    gambarPosisi(true);
  });

  /* ---------- tombol layar penuh ---------- */

  btnKeluar.addEventListener('click', function () {
    if (document.fullscreenElement) {
      var o = window.screen && window.screen.orientation;
      if (o && typeof o.unlock === 'function') o.unlock();
      document.exitFullscreen().catch(function () {});
      btnKeluar.textContent = '\u2922 Layar penuh';
      btnKeluar.classList.remove('tb-keluar-aktif');
    } else {
      mintaLayarPenuh();
      btnKeluar.textContent = '\u2715 Keluar';
      btnKeluar.classList.add('tb-keluar-aktif');
    }
  });

  document.addEventListener('fullscreenchange', function () {
    if (!mulai) gambarPintu();
    if (document.fullscreenElement) {
      btnKeluar.textContent = '\u2715 Keluar';
      btnKeluar.classList.add('tb-keluar-aktif');
    } else {
      btnKeluar.textContent = '\u2922 Layar penuh';
      btnKeluar.classList.remove('tb-keluar-aktif');
    }
  });

  /* ---------- musik ---------- */

  if (musikUrl) {
    audioEl = el('audio');
    audioEl.src = musikUrl;
    audioEl.loop = true;
    audioEl.preload = 'none';
    audioEl.style.display = 'none';
    document.body.appendChild(audioEl);
    btnMusik.hidden = false;
    if (D.musikLabel) btnMusik.title = D.musikLabel;
    btnMusik.addEventListener('click', ketukMusik);
    audioEl.addEventListener('pause', function () {
      btnMusik.classList.remove('tb-musik-aktif');
      isiTombolMusik(false);
      btnMusik.setAttribute('aria-pressed', 'false');
    });
    audioEl.addEventListener('play', function () {
      btnMusik.classList.add('tb-musik-aktif');
      isiTombolMusik(true);
      btnMusik.setAttribute('aria-pressed', 'true');
    });
  }

  /* ---------- mulai ---------- */

  gambarPintu();
  gambarUlang();
  ukur();
  /* Tombol layar penuh hanya relevan setelah undangan dibuka (sama seperti template asli). */
  btnKeluar.hidden = true;

  /* Body tidak boleh ikut tergulir di undangan. */
  document.body.style.overflow = 'hidden';
})();
