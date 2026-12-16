/* ============================================================
   Logika undangan — port dari:
     app/u/_template/layar.ts        (aturan "layar kosong tidak dirender")
     app/u/_template/boarding-pass.tsx (isi tiap layar)
     app/u/_template/LayarGeser.tsx   (geser horizontal + navigasi)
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
  var ucapan = (D.ucapan || []).slice();

  /* ---------- util ---------- */

  function el(tag, kelas, teks) {
    var n = document.createElement(tag);
    if (kelas) n.className = kelas;
    if (teks != null) n.textContent = teks;
    return n;
  }

  function bersih(nilai) {
    return String(nilai == null ? '' : nilai).trim();
  }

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
    } catch (e) {
      return String(iso || '');
    }
  }

  function waktuTeks(s) {
    var d = new Date(aman(s.mulai));
    if (isNaN(d.getTime())) return '';
    return formatWaktu(s.mulai, s.zona || 'Asia/Jakarta');
  }

  /* Sesi terdekat yang belum lewat — sumber hitung mundur. */
  function sesiTerdekat(sekarang) {
    var kandidat = sesi
      .map(function (s) { return { s: s, t: new Date(aman(s.mulai)).getTime() }; })
      .filter(function (x) { return isFinite(x.t) && x.t > sekarang; })
      .sort(function (a, b) { return a.t - b.t; });
    return kandidat.length ? kandidat[0].s : null;
  }

  function adaAmplop() {
    var r = acara.rekening;
    return Boolean(
      (r && (r.bank || r.nomor)) || acara.qris || acara.kadoAlamat
    );
  }

  function teksNomorMeja() {
    var meja = tamu && bersih(tamu.nomorMeja);
    return meja || null;
  }

  function namaPasangan() {
    return (acara.nama1 || 'Mempelai') + ' & ' + (acara.nama2 || 'Mempelai');
  }

  /* ---------- aturan layar (mirror susunLayar) ---------- */

  function susunLayar() {
    var daftar = [
      { kunci: 'cover', nama: 'Undangan' },
      { kunci: 'mempelai', nama: 'Mempelai' },
    ];
    if (sesi.length > 0) daftar.push({ kunci: 'acara', nama: 'Acara' });
    if (sesi.length > 0 && sesiTerdekat(Date.now())) daftar.push({ kunci: 'hitung', nama: 'Hitung mundur' });
    if ((acara.kisah || []).length > 0) daftar.push({ kunci: 'kisah', nama: 'Kisah' });
    if ((acara.galeri || []).length > 0) daftar.push({ kunci: 'galeri', nama: 'Galeri' });
    if (adaAmplop()) daftar.push({ kunci: 'amplop', nama: 'Amplop' });
    if (sesi.length > 0) daftar.push({ kunci: 'rsvp', nama: 'RSVP' });
    if (ucapan.length > 0 || tamu) daftar.push({ kunci: 'ucapan', nama: 'Ucapan' });
    return daftar;
  }

  /* ---------- QR sederhana (placeholder deterministik) ----------
     Tanpa pustaka luar, kita gambar pola pseudo-QR dari token. Untuk QR asli,
     isi `tamu.qrUrl` di data.js dengan path gambar. */

  function polaQr(teks) {
    var sel = 21;
    var grid = [];
    var benih = 0;
    for (var i = 0; i < teks.length; i++) benih = (benih * 31 + teks.charCodeAt(i)) >>> 0;
    function acak() {
      benih ^= benih << 13; benih >>>= 0;
      benih ^= benih >> 17;
      benih ^= benih << 5; benih >>>= 0;
      return benih / 4294967296;
    }
    for (var y = 0; y < sel; y++) {
      grid[y] = [];
      for (var x = 0; x < sel; x++) grid[y][x] = acak() > 0.5 ? 1 : 0;
    }
    /* Tiga finder pattern di sudut, meniru QR asli. */
    function finder(ox, oy) {
      for (var dy = -1; dy <= 7; dy++) {
        for (var dx = -1; dx <= 7; dx++) {
          var gx = ox + dx, gy = oy + dy;
          if (gx < 0 || gy < 0 || gx >= sel || gy >= sel) continue;
          var tepi = (dx >= 0 && dx <= 6 && dy >= 0 && dy <= 6);
          var dalam = (dx >= 2 && dx <= 4 && dy >= 2 && dy <= 4);
          grid[gy][gx] = tepi && !dalam ? 1 : 0;
        }
      }
    }
    finder(1, 1); finder(13, 1); finder(1, 13);
    return grid;
  }

  function buatQrSvg(teks, ukuran) {
    var grid = polaQr(teks || 'nusainvite');
    var sel = grid.length;
    var ns = 'http://www.w3.org/2000/svg';
    var svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('viewBox', '0 0 ' + sel + ' ' + sel);
    svg.setAttribute('width', ukuran);
    svg.setAttribute('height', ukuran);
    svg.setAttribute('role', 'img');
    svg.setAttribute('aria-label', 'Kode QR boarding pass (contoh)');
    svg.setAttribute('shape-rendering', 'crispEdges');
    var latar = document.createElementNS(ns, 'rect');
    latar.setAttribute('width', sel);
    latar.setAttribute('height', sel);
    latar.setAttribute('fill', '#ffffff');
    svg.appendChild(latar);
    for (var y = 0; y < sel; y++) {
      for (var x = 0; x < sel; x++) {
        if (!grid[y][x]) continue;
        var r = document.createElementNS(ns, 'rect');
        r.setAttribute('x', x);
        r.setAttribute('y', y);
        r.setAttribute('width', 1);
        r.setAttribute('height', 1);
        r.setAttribute('fill', '#14233b');
        svg.appendChild(r);
      }
    }
    return svg;
  }

  /* ---------- layar: cover ---------- */

  function layarCover() {
    var art = el('article', 'bp-tiket');

    art.appendChild(el('div', 'bp-eyebrow',
      'BOARDING PASS \u00b7 ' + (acara.tagline || 'UNDANGAN PERNIKAHAN')));

    var h1 = el('h1', 'bp-nama-besar');
    h1.appendChild(document.createTextNode(acara.nama1 || 'Mempelai'));
    h1.appendChild(document.createTextNode(' '));
    h1.appendChild(el('em', null, '&'));
    h1.appendChild(document.createTextNode(' '));
    h1.appendChild(document.createTextNode(acara.nama2 || 'Mempelai'));
    art.appendChild(h1);

    var sub = el('p', 'bp-sub', acara.quoteTeks || 'Kami menantikan kehadiranmu di hari bahagia kami.');
    if (acara.quoteSumber) {
      sub.appendChild(document.createElement('br'));
      var sumber = el('span', null, acara.quoteSumber);
      sumber.style.fontSize = '11px';
      sub.appendChild(sumber);
    }
    art.appendChild(sub);

    var rute = el('div', 'bp-rute');

    var kepada = el('span');
    kepada.appendChild(document.createTextNode('KEPADA'));
    kepada.appendChild(document.createElement('br'));
    kepada.appendChild(el('strong', null, tamu ? String(tamu.nama).toUpperCase() : 'TAMU UNDANGAN'));
    rute.appendChild(kepada);

    if (sesi.length > 0) {
      var awal = sesi[0];
      var sesiSel = el('span');
      sesiSel.appendChild(document.createTextNode(String(awal.nama).toUpperCase()));
      sesiSel.appendChild(document.createElement('br'));
      sesiSel.appendChild(el('strong', null, waktuTeks(awal) || String(awal.mulai)));
      rute.appendChild(sesiSel);
    }

    var meja = teksNomorMeja();
    if (meja) rute.appendChild(el('span', 'bp-meja', '\uD83E\uDE91 ' + meja));

    art.appendChild(rute);
    return art;
  }

  /* ---------- layar: mempelai ---------- */

  function layarMempelai() {
    var kartu = el('div', 'bp-kartu');
    kartu.appendChild(el('h2', 'bp-judul', 'Mempelai'));
    kartu.appendChild(el('p', 'bp-ket',
      'Dengan memohon rahmat dan ridha Allah SWT, kami mengundang Anda.'));

    var dua = el('div', 'bp-dua');
    [
      { profil: acara.mempelai1 || {}, cadangan: acara.nama1 },
      { profil: acara.mempelai2 || {}, cadangan: acara.nama2 },
    ].forEach(function (o) {
      var orang = el('div', 'bp-orang');
      if (o.profil.foto) {
        var img = el('img', 'bp-foto');
        img.src = o.profil.foto;
        img.alt = 'Foto ' + (o.profil.nama || o.cadangan || 'mempelai');
        orang.appendChild(img);
      }
      orang.appendChild(el('div', 'bp-orang-nama', o.profil.nama || o.cadangan || '\u2014'));
      if (o.profil.ortu) orang.appendChild(el('div', 'bp-orang-kecil', o.profil.ortu));
      if (o.profil.ig) {
        var a = el('a', 'bp-orang-kecil', o.profil.ig);
        a.href = 'https://instagram.com/' + String(o.profil.ig).replace(/^@/, '');
        a.target = '_blank';
        a.rel = 'noreferrer noopener';
        a.style.color = '#2C5FA8';
        a.style.textDecoration = 'none';
        a.style.display = 'inline-block';
        a.style.marginTop = '4px';
        orang.appendChild(a);
      }
      dua.appendChild(orang);
    });
    kartu.appendChild(dua);

    if ((acara.turut || []).length > 0) {
      var kotak = el('div');
      kotak.style.marginTop = '16px';
      var label = el('div', 'bp-baris-label', 'TURUT MENGUNDANG');
      label.style.marginBottom = '4px';
      kotak.appendChild(label);
      acara.turut.forEach(function (t) {
        kotak.appendChild(el('div', 'bp-orang-kecil', t));
      });
      kartu.appendChild(kotak);
    }

    return kartu;
  }

  /* ---------- layar: acara ---------- */

  function layarAcara() {
    var kartu = el('div', 'bp-kartu');
    kartu.appendChild(el('h2', 'bp-judul', 'Acara'));
    kartu.appendChild(el('p', 'bp-ket',
      'Catat waktu dan tempatnya. Nomor meja ada di boarding pass Anda.'));

    sesi.forEach(function (s) {
      var baris = el('div', 'bp-baris');
      baris.style.flexDirection = 'column';
      baris.style.alignItems = 'stretch';
      baris.style.gap = '4px';

      baris.appendChild(el('div', 'bp-baris-label', String(s.nama).toUpperCase()));

      var isi = el('div', 'bp-baris-isi', waktuTeks(s) || 'Waktu menyusul');
      isi.style.textAlign = 'left';
      isi.style.fontSize = '15px';
      baris.appendChild(isi);

      baris.appendChild(el('div', 'bp-orang-kecil', s.lokasi || 'Lokasi menyusul'));

      if (s.jawaban) {
        var jw = el('div', 'bp-orang-kecil',
          s.jawaban.status === 'hadir'
            ? 'Jawaban Anda: hadir, ' + s.jawaban.jumlah + ' orang'
            : 'Jawaban Anda: tidak bisa hadir');
        jw.style.color = s.jawaban.status === 'hadir' ? '#1B7A4B' : '#8A1F1F';
        baris.appendChild(jw);
      }
      kartu.appendChild(baris);
    });

    var tombolBaris = el('div');
    tombolBaris.style.display = 'flex';
    tombolBaris.style.gap = '8px';
    tombolBaris.style.flexWrap = 'wrap';
    tombolBaris.style.marginTop = '14px';

    if (acara.mapsUrl) {
      var peta = el('a', 'bp-tombol bp-tombol-garis', '\uD83D\uDCCD Buka peta');
      peta.href = acara.mapsUrl;
      peta.target = '_blank';
      peta.rel = 'noreferrer noopener';
      tombolBaris.appendChild(peta);
    }
    if (acara.liveUrl) {
      var live = el('a', 'bp-tombol bp-tombol-garis', '\u25B6 Siaran langsung');
      live.href = acara.liveUrl;
      live.target = '_blank';
      live.rel = 'noreferrer noopener';
      tombolBaris.appendChild(live);
    }
    if (tombolBaris.children.length) kartu.appendChild(tombolBaris);

    if (acara.dresscode) {
      var dc = el('div');
      dc.style.marginTop = '14px';
      dc.appendChild(el('div', 'bp-baris-label', 'DRESS CODE'));
      var dcIsi = el('div', null, acara.dresscode);
      dcIsi.style.fontSize = '13.5px';
      dcIsi.style.fontWeight = '600';
      dc.appendChild(dcIsi);
      kartu.appendChild(dc);
    }

    if (acara.protokol) {
      var pr = el('div');
      pr.style.marginTop = '12px';
      pr.appendChild(el('div', 'bp-baris-label', 'CATATAN'));
      var prTeks = el('p', 'bp-orang-kecil', acara.protokol);
      prTeks.style.whiteSpace = 'pre-wrap';
      pr.appendChild(prTeks);
      kartu.appendChild(pr);
    }

    if (acara.parkir) {
      var pk = el('div');
      pk.style.marginTop = '12px';
      pk.appendChild(el('div', 'bp-baris-label', 'PARKIR'));
      var pkTeks = el('p', 'bp-orang-kecil', acara.parkir);
      pkTeks.style.whiteSpace = 'pre-wrap';
      pk.appendChild(pkTeks);
      kartu.appendChild(pk);
    }

    return kartu;
  }

  /* ---------- layar: hitung mundur ---------- */

  var hitungTimer = null;

  function layarHitung() {
    var kartu = el('div', 'bp-kartu');
    kartu.appendChild(el('h2', 'bp-judul', 'Menuju hari bahagia'));

    var depan = sesiTerdekat(Date.now());
    if (!depan) return kartu;

    var ket = el('p', 'bp-ket');
    ket.style.textAlign = 'center';
    ket.style.marginBottom = '10px';
    kartu.appendChild(ket);

    var baris = el('div', 'bp-hitung');
    baris.setAttribute('role', 'timer');
    baris.setAttribute('aria-live', 'off');

    var sel = [
      { label: 'HARI', nilai: null },
      { label: 'JAM', nilai: null },
      { label: 'MENIT', nilai: null },
      { label: 'DETIK', nilai: null },
    ];
    sel.forEach(function (s) {
      var kotak = el('div', 'bp-hitung-sel');
      s.node = el('div', 'bp-hitung-angka', '00');
      kotak.appendChild(s.node);
      kotak.appendChild(el('div', 'bp-hitung-label', s.label));
      s.kotak = kotak;
      baris.appendChild(kotak);
    });
    kartu.appendChild(baris);

    var tujuan = new Date(aman(depan.mulai)).getTime();

    function gambar() {
      var sisa = Math.max(0, tujuan - Date.now());
      var habis = sisa === 0;
      ket.textContent = habis ? 'Hari bahagia sudah tiba.' : 'Menuju ' + depan.nama;
      baris.style.display = habis ? 'none' : 'flex';
      if (habis) return;
      var nilai = [
        Math.floor(sisa / 86400000),
        Math.floor((sisa % 86400000) / 3600000),
        Math.floor((sisa % 3600000) / 60000),
        Math.floor((sisa % 60000) / 1000),
      ];
      sel.forEach(function (s, i) {
        s.node.textContent = String(nilai[i]).padStart(2, '0');
      });
    }

    gambar();
    if (hitungTimer) clearInterval(hitungTimer);
    hitungTimer = setInterval(gambar, 1000);

    return kartu;
  }

  /* ---------- layar: kisah ---------- */

  function layarKisah() {
    var kartu = el('div', 'bp-kartu');
    kartu.appendChild(el('h2', 'bp-judul', 'Kisah kami'));

    var daftar = el('div', 'bp-kisah');
    (acara.kisah || []).forEach(function (k) {
      var item = el('div', 'bp-kisah-item');
      item.appendChild(el('div', 'bp-kisah-tahun', k.tahun || ''));
      var kanan = el('div');
      kanan.appendChild(el('div', 'bp-kisah-judul', k.judul || ''));
      if (k.teks) {
        var t = el('p', 'bp-kisah-teks', k.teks);
        t.style.whiteSpace = 'pre-wrap';
        kanan.appendChild(t);
      }
      item.appendChild(kanan);
      daftar.appendChild(item);
    });
    kartu.appendChild(daftar);
    return kartu;
  }

  /* ---------- layar: galeri ---------- */

  function layarGaleri() {
    var kartu = el('div', 'bp-kartu');
    kartu.appendChild(el('h2', 'bp-judul', 'Galeri'));

    var galeri = acara.galeri || [];
    var ket = acara.galeriKeterangan || [];
    var grid = el('div', 'bp-galeri');

    galeri.forEach(function (src, i) {
      var fig = el('figure');
      fig.style.margin = '0';
      var img = el('img');
      img.src = src;
      img.alt = ket[i] || 'Foto ' + (i + 1);
      img.loading = 'lazy';
      fig.appendChild(img);
      if (ket[i]) fig.appendChild(el('figcaption', 'bp-galeri-ket', ket[i]));
      grid.appendChild(fig);
    });

    kartu.appendChild(grid);
    return kartu;
  }

  /* ---------- layar: amplop ---------- */

  function layarAmplop() {
    var kartu = el('div', 'bp-kartu');
    kartu.appendChild(el('h2', 'bp-judul', 'Amplop digital'));
    kartu.appendChild(el('p', 'bp-ket',
      'Bagi yang ingin memberi tanda kasih. Terima kasih atas doanya.'));

    var r = acara.rekening;
    if (r && r.nomor) {
      var rek = el('div', 'bp-rek');
      rek.appendChild(el('div', 'bp-rek-bank', r.bank || 'Bank'));
      rek.appendChild(el('div', 'bp-rek-nomor', r.nomor));
      rek.appendChild(el('div', 'bp-rek-atas', 'a.n. ' + (r.atasNama || '\u2014')));
      kartu.appendChild(rek);
    }

    var qris = acara.qris;
    if (qris || tamu) {
      var kotak = el('div');
      kotak.style.textAlign = 'center';
      var label = el('div', 'bp-baris-label', 'QRIS');
      label.style.marginBottom = '4px';
      kotak.appendChild(label);
      if (qris) {
        var img = el('img', 'bp-qris');
        img.src = qris;
        img.alt = 'Kode QRIS';
        img.loading = 'lazy';
        kotak.appendChild(img);
      } else {
        var qr = buatQrSvg('QRIS-' + (acara.nama1 || '') + (acara.nama2 || ''), 190);
        qr.setAttribute('class', 'bp-qris');
        kotak.appendChild(qr);
        var cat = el('p', 'bp-catatan', 'Contoh QRIS \u2014 isi "qris" di data.js dengan gambar QRIS asli.');
        kotak.appendChild(cat);
      }
      kartu.appendChild(kotak);
    }

    if (acara.kadoAlamat) {
      var alamat = el('div');
      alamat.style.marginTop = '12px';
      alamat.appendChild(el('div', 'bp-baris-label', 'ALAMAT KIRIM KADO'));
      var teks = el('p', 'bp-orang-kecil', acara.kadoAlamat);
      teks.style.whiteSpace = 'pre-wrap';
      alamat.appendChild(teks);
      kartu.appendChild(alamat);
    }

    return kartu;
  }

  /* ---------- layar: RSVP ---------- */

  function layarRsvp() {
    var kartu = el('div', 'bp-kartu');
    kartu.appendChild(el('h2', 'bp-judul', 'Konfirmasi kehadiran'));

    if (!tamu) {
      kartu.appendChild(el('p', 'bp-ket',
        'RSVP hanya bisa dikirim lewat tautan pribadi yang dikirim tuan rumah.'));
      return kartu;
    }

    kartu.appendChild(el('p', 'bp-ket',
      'Beri tahu kami apakah Anda bisa hadir. Jawaban hanya tersimpan selama halaman ini terbuka.'));

    var pesan = el('div');
    kartu.appendChild(pesan);

    var form = el('form');

    sesi.forEach(function (s) {
      var fs = el('fieldset');
      fs.style.border = '0';
      fs.style.padding = '0';
      fs.style.margin = '0 0 14px';

      var lg = el('legend', 'bp-baris-label', String(s.nama).toUpperCase());
      lg.style.marginBottom = '6px';
      fs.appendChild(lg);

      var pilih = el('div', 'bp-pilihan');
      [
        { nilai: 'hadir', teks: 'Hadir' },
        { nilai: 'tidak', teks: 'Tidak bisa' },
      ].forEach(function (p) {
        var lab = el('label');
        var radio = el('input');
        radio.type = 'radio';
        radio.name = 'status_' + s.id;
        radio.value = p.nilai;
        radio.checked = !!(s.jawaban && s.jawaban.status === p.nilai);
        lab.appendChild(radio);
        lab.appendChild(document.createTextNode(' ' + p.teks));
        pilih.appendChild(lab);
      });
      fs.appendChild(pilih);

      var labJumlah = el('label', 'bp-label-kecil', 'Jumlah orang');
      fs.appendChild(labJumlah);

      var select = el('select', 'bp-isian');
      var kuota = Math.max(1, (tamu && tamu.kuota) || 1);
      for (var n = 1; n <= kuota; n++) {
        var opt = el('option', null, n + ' orang');
        opt.value = String(n);
        select.appendChild(opt);
      }
      select.value = String((s.jawaban && s.jawaban.jumlah) || Math.min(2, kuota));
      s._select = select;
      fs.appendChild(select);

      form.appendChild(fs);
    });

    var kirim = el('button', 'bp-tombol bp-tombol-utama', 'Kirim RSVP');
    kirim.type = 'submit';
    kirim.style.width = '100%';
    form.appendChild(kirim);

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      sesi.forEach(function (s) {
        var dipilih = form.querySelector('input[name="status_' + s.id + '"]:checked');
        if (!dipilih) {
          s.jawaban = null;
          return;
        }
        var jumlah = dipilih.value === 'tidak'
          ? 0
          : parseInt(s._select ? s._select.value : '1', 10) || 1;
        s.jawaban = { status: dipilih.value, jumlah: jumlah };
      });
      pesan.innerHTML = '';
      pesan.appendChild(el('div', 'bp-pesan bp-pesan-ok', 'RSVP tersimpan. Terima kasih!'));
      pesan.firstChild.setAttribute('role', 'status');
      gambarUlang();
    });

    kartu.appendChild(form);

    if (tamu && (tamu.qrUrl || tamu.qrToken)) {
      var kotak = el('div', 'bp-qr-kotak');
      kotak.style.marginTop = '18px';
      kotak.appendChild(el('div', 'bp-baris-label',
        'BOARDING PASS \u00b7 TUNJUKKAN SAAT MASUK'));
      if (tamu.qrUrl) {
        var img = el('img');
        img.src = tamu.qrUrl;
        img.alt = 'Kode QR boarding pass';
        kotak.appendChild(img);
      } else {
        kotak.appendChild(buatQrSvg(tamu.qrToken, 150));
      }
      kotak.appendChild(el('p', 'bp-catatan',
        'Satu tamu hanya bisa check-in satu kali per sesi.'));
      kartu.appendChild(kotak);
    }

    return kartu;
  }

  /* ---------- layar: ucapan ---------- */

  function layarUcapan() {
    var kartu = el('div', 'bp-kartu');
    kartu.appendChild(el('h2', 'bp-judul', 'Ucapan & doa'));

    var ket = el('p', 'bp-ket',
      ucapan.length > 0
        ? ucapan.length + ' ucapan dari tamu lain.'
        : 'Jadilah yang pertama menulis ucapan.');
    kartu.appendChild(ket);

    var pesan = el('div');
    kartu.appendChild(pesan);

    if (tamu) {
      var form = el('form');
      form.style.marginBottom = '14px';

      var label = el('label', 'bp-baris-label', 'UCAPAN ANDA');
      label.style.display = 'block';
      label.style.marginBottom = '4px';
      form.appendChild(label);

      var area = el('textarea', 'bp-isian');
      area.rows = 3;
      area.maxLength = 500;
      area.required = true;
      area.placeholder = 'Tulis ucapan untuk ' + (acara.nama1 || '') + ' & ' + (acara.nama2 || '') + '\u2026';
      form.appendChild(area);

      var aksi = el('div');
      aksi.style.display = 'flex';
      aksi.style.alignItems = 'center';
      aksi.style.gap = '10px';
      aksi.style.marginTop = '8px';
      aksi.style.flexWrap = 'wrap';

      var kirim = el('button', 'bp-tombol bp-tombol-utama', 'Kirim ucapan');
      kirim.type = 'submit';
      aksi.appendChild(kirim);

      var cat = el('span', 'bp-catatan', 'Terkirim sebagai ' + tamu.nama + '.');
      cat.style.margin = '0';
      aksi.appendChild(cat);

      form.appendChild(aksi);

      form.addEventListener('submit', function (e) {
        e.preventDefault();
        var teks = bersih(area.value);
        if (!teks) return;
        ucapan.unshift({
          id: 'baru-' + Date.now(),
          nama: tamu.nama,
          pesan: teks,
          waktu: formatWaktu(new Date().toISOString(), 'Asia/Jakarta'),
        });
        gambarUlang();
      });

      kartu.appendChild(form);
    } else {
      kartu.appendChild(el('p', 'bp-orang-kecil',
        'Ucapan hanya bisa dikirim lewat tautan pribadi yang dikirim tuan rumah.'));
    }

    var daftar = el('div', 'bp-ucapan');
    ucapan.forEach(function (u) {
      var item = el('div', 'bp-ucapan-item');
      var kepala = el('div');
      kepala.appendChild(el('span', 'bp-ucapan-nama', u.nama));
      kepala.appendChild(el('span', 'bp-ucapan-waktu', u.waktu || ''));
      item.appendChild(kepala);
      item.appendChild(el('p', 'bp-ucapan-teks', u.pesan));
      daftar.appendChild(item);
    });
    kartu.appendChild(daftar);

    if (acara.quotePenutup) {
      var tutup = el('p', 'bp-catatan', acara.quotePenutup);
      tutup.style.marginTop = '16px';
      tutup.style.textAlign = 'center';
      tutup.style.fontStyle = 'italic';
      kartu.appendChild(tutup);
    }

    return kartu;
  }

  /* ---------- perakitan ---------- */

  var ISI = {
    cover: layarCover,
    mempelai: layarMempelai,
    acara: layarAcara,
    hitung: layarHitung,
    kisah: layarKisah,
    galeri: layarGaleri,
    amplop: layarAmplop,
    rsvp: layarRsvp,
    ucapan: layarUcapan,
  };

  var rel = document.getElementById('rel');
  var titikWadah = document.getElementById('titik');
  var tombolMundur = document.getElementById('mundur');
  var tombolMaju = document.getElementById('maju');
  var labelNama = document.getElementById('label-nama');
  var labelHitung = document.getElementById('label-hitung');
  var sr = document.getElementById('sr');

  var layarAktif = 0;
  var jumlahLayar = 0;

  function gambarUlang() {
    if (hitungTimer) { clearInterval(hitungTimer); hitungTimer = null; }

    var layar = susunLayar();
    jumlahLayar = layar.length;

    /* Jaga posisi geser saat daftar layar berubah (mis. setelah kirim ucapan). */
    var target = Math.min(layarAktif, jumlahLayar - 1);
    if (target < 0) target = 0;

    rel.innerHTML = '';
    layar.forEach(function (l, i) {
      var seksi = el('section', 'bp-layar');
      seksi.setAttribute('aria-label', (i + 1) + ' dari ' + jumlahLayar + ': ' + l.nama);
      seksi.setAttribute('aria-hidden', i !== target ? 'true' : 'false');
      seksi.appendChild(ISI[l.kunci]());
      rel.appendChild(seksi);
    });

    titikWadah.innerHTML = '';
    layar.forEach(function (l, i) {
      var b = el('button', 'bp-titik-btn' + (i === target ? ' aktif' : ''));
      b.type = 'button';
      b.setAttribute('role', 'tab');
      b.setAttribute('aria-selected', i === target ? 'true' : 'false');
      b.title = l.nama;
      b.appendChild(el('span', 'bp-sr', l.nama));
      b.addEventListener('click', function () { ke(i); });
      titikWadah.appendChild(b);
    });

    sr.textContent = layar.map(function (l) { return l.nama; }).join(' \u00b7 ');
    rel.setAttribute('aria-label', 'Undangan ' + namaPasangan());

    ke(target, true);
  }

  function ke(i, tanpaGeser) {
    var tujuan = Math.max(0, Math.min(i, jumlahLayar - 1));
    if (!tanpaGeser) {
      rel.scrollTo({ left: rel.clientWidth * tujuan, behavior: 'smooth' });
    } else {
      rel.scrollLeft = rel.clientWidth * tujuan;
    }
    aktifkan(tujuan);
  }

  function aktifkan(i) {
    layarAktif = i;
    var layar = rel.children;
    for (var k = 0; k < layar.length; k++) {
      layar[k].setAttribute('aria-hidden', k === i ? 'false' : 'true');
    }
    var titik = titikWadah.children;
    for (var t = 0; t < titik.length; t++) {
      titik[t].classList.toggle('aktif', t === i);
      titik[t].setAttribute('aria-selected', t === i ? 'true' : 'false');
    }
    tombolMundur.disabled = i === 0;
    tombolMaju.disabled = i === jumlahLayar - 1;
    var layarData = susunLayar();
    labelNama.textContent = layarData[i] ? layarData[i].nama : '';
    labelHitung.textContent = (i + 1) + ' / ' + jumlahLayar;
  }

  tombolMundur.addEventListener('click', function () { ke(layarAktif - 1); });
  tombolMaju.addEventListener('click', function () { ke(layarAktif + 1); });

  rel.addEventListener('scroll', function () {
    var i = Math.round(rel.scrollLeft / Math.max(rel.clientWidth, 1));
    if (i !== layarAktif && i >= 0 && i < jumlahLayar) aktifkan(i);
  });

  window.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowRight') { e.preventDefault(); ke(layarAktif + 1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); ke(layarAktif - 1); }
  });

  window.addEventListener('resize', function () {
    rel.scrollLeft = rel.clientWidth * layarAktif;
  });

  /* Musik latar opsional. */
  if (D.musik) {
    var audio = el('audio');
    audio.src = D.musik;
    audio.loop = true;
    audio.autoplay = true;
    audio.preload = 'none';
    audio.style.display = 'none';
    document.body.appendChild(audio);
  }

  gambarUlang();
})();
