/* Fondasi bersama template HTML: data, hitung mundur, RSVP, doa, salin, kalender, bunyi. Tanpa pustaka.
   Dibuka langsung = data contoh dan tidak mengirim apa pun. Di dalam undangan (_template/html/bingkai.tsx) `D` diisi
   data asli dari `parent.__undangan`, dan RSVP serta doa dikirim ke API. Field teks boleh kosong; bagian tanpa data
   disembunyikan di sini. Tampilan sepenuhnya milik tiap template. */
(() => {
  const F = '../_bersama/foto/';
  const q = new URLSearchParams(location.search);
  const D = {
    tamu: (q.get('to') || 'Budi Santoso').slice(0, 60),
    nama1: 'Rani', nama2: 'Dimas', tanggal: 'Minggu, 20 Juni 2027', tanggalPendek: '20.06.2027', mulai: '2027-06-20T08:00:00+07:00',
    kutipan: { teks: 'Dan di antara tanda-tanda kekuasaan-Nya ialah Dia menciptakan untukmu pasangan.', sumber: 'QS. Ar-Rum: 21' },
    mempelai: [
      { nama: 'Rani Anggraini, S.Pd.', ortu: 'Putri Bapak Sutrisno & Ibu Wati', ig: 'rani' },
      { nama: 'Dimas Pratama, S.Kom.', ortu: 'Putra Bapak Heri & Ibu Lestari', ig: 'dimas' },
    ],
    acara: [
      { nama: 'Akad nikah', jam: '08.00 WIB', tanggal: 'Minggu, 20 Juni 2027', tempat: 'Masjid Al-Ikhlas', iso: '2027-06-20T08:00:00+07:00' },
      { nama: 'Resepsi', jam: '11.00 WIB', tanggal: 'Minggu, 20 Juni 2027', tempat: 'Gedung Serbaguna Melati', iso: '2027-06-20T11:00:00+07:00' },
    ],
    peta: 'https://maps.google.com/?q=Gedung+Serbaguna+Melati+Bandung', busana: 'Batik / earth tone', catatan: 'Mohon datang 15 menit lebih awal.',
    kisah: [
      { tahun: '2020', judul: 'Pertama bertemu', teks: 'Satu kelompok di acara kampus. Kopinya dingin, ceritanya tidak habis.' },
      { tahun: '2022', judul: 'Jarak 600 kilometer', teks: 'Dua kota, satu panggilan telepon setiap malam.' },
      { tahun: '2024', judul: 'Lamaran', teks: 'Di ruang tamu rumah keluarga, disaksikan orang tua kami.' },
    ],
    galeri: [
      { src: F + 'galeri-1.webp', ket: 'Sore di dermaga' }, { src: F + 'galeri-2.webp', ket: 'Kopi yang selalu dingin karena cerita' },
      { src: F + 'galeri-3.webp', ket: 'Hari lamaran' }, { src: F + 'galeri-4.webp', ket: 'Satu payung berdua' },
    ],
    doa: [
      { nama: 'Alya & Reza', pesan: 'Selamat, Rani dan Dimas! Semoga rumah tangganya selalu teduh dan penuh tawa.' },
      { nama: 'Keluarga Bapak Surya', pesan: 'Semoga menjadi keluarga yang sakinah, mawaddah, warahmah.' },
      { nama: 'Dinda', pesan: 'Akhirnya! Aku sudah siapkan kebaya dari bulan lalu.' },
      { nama: 'Pak Hendra', pesan: 'Bahagia selalu untuk kalian berdua. Sampai bertemu di hari akad.' },
      { nama: 'Bu Ratna', pesan: 'Ibu ikut terharu. Saling jaga dan saling sabar, Nak.' },
      { nama: 'Tim futsal', pesan: 'Dimas boleh absen latihan sebulan. Selamat menempuh hidup baru!' },
    ],
    kado: { bank: 'BCA', nomor: '1234567890', atasNama: 'Rani Anggraini', alamat: 'Jl. Melati No. 7, Bandung' },
    penutup: 'Terima kasih atas doa dan kehadiran Anda.', turut: ['Keluarga Bapak Sutrisno', 'Keluarga Bapak Heri'],
    foto: (set, siapa) => `${F}${set}-${siapa}.webp`,
  };
  /* ===== data asli ===== */
  let J = null; try { J = window.__undangan || (parent !== window && parent.__undangan) || null; } catch { J = null; }
  const A = J?.data ?? null; const tanpa = [];
  /** Bingkai bersudut untuk foto biasa atau inisial, seukuran foto potongan (3:5). */
  const kartuFoto = (i) => {
    const c = document.createElement('canvas'); c.width = 600; c.height = 1000; const x = c.getContext('2d');
    const bentuk = () => { x.beginPath(); x.moveTo(70, 250); x.lineTo(110, 210); x.lineTo(530, 210); x.lineTo(530, 960); x.lineTo(490, 1000); x.lineTo(70, 1000); x.closePath(); };
    bentuk(); x.fillStyle = '#f3e9d6'; x.fill(); x.save(); bentuk(); x.clip(); x.strokeStyle = '#8b6b4a40'; x.lineWidth = 3; for (let k = -1000; k < 1000; k += 46) { x.beginPath(); x.moveTo(k, 200); x.lineTo(k + 800, 1000); x.stroke(); x.beginPath(); x.moveTo(k + 800, 200); x.lineTo(k, 1000); x.stroke(); } x.restore();
    x.fillStyle = '#5a3b28'; x.font = '700 300px Georgia, serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(A.mempelai[i].inisial, 300, 620); bentuk(); x.lineWidth = 14; x.strokeStyle = '#5a3b28'; x.stroke();
    const src = A.foto.biasa[i]; const hasil = c.toDataURL('image/webp', 0.8);
    if (src) { const g = new Image(); g.onload = () => { const s = Math.max(460 / g.width, 790 / g.height), w = g.width * s, h = g.height * s; x.save(); bentuk(); x.clip(); x.drawImage(g, 300 - w / 2, 210 + (790 - h) * 0.25, w, h); x.restore(); bentuk(); x.stroke(); let u; try { u = c.toDataURL('image/webp', 0.86); } catch { return; } kartu[i] = u; document.querySelectorAll('img').forEach((e) => { if (e.src === hasil) e.src = u; }); document.querySelectorAll('image').forEach((e) => { if (e.getAttribute('href') === hasil) e.setAttribute('href', u); }); }; g.src = src; }
    return hasil;
  };
  const kartu = [null, null];
  if (A) {
    const ada = (x, bagian) => { if (!x) tanpa.push(bagian); return x; };
    Object.assign(D, { tamu: A.tamu, nama1: A.nama1, nama2: A.nama2, tanggal: A.tanggal, tanggalPendek: A.tanggalPendek, mempelai: A.mempelai, penutup: A.penutup, turut: A.turut });
    if (ada(A.mulai, 'hitung')) D.mulai = A.mulai;
    if (ada(A.kutipan, 'kutipan')) D.kutipan = A.kutipan;
    if (ada(A.acara, 'acara')) { D.acara = A.acara.sesi.map((s) => ({ nama: s.nama, jam: s.jam, tanggal: s.tanggal, tempat: s.lokasi, iso: s.mulaiIso })); D.peta = A.acara.mapsUrl || '#tanpa-peta'; D.busana = A.acara.dresscode; D.catatan = A.acara.catatan.join(' '); }
    if (ada(A.kisah.length, 'kisah')) D.kisah = A.kisah;
    if (ada(A.galeri.length, 'galeri')) D.galeri = A.galeri.map((g) => ({ src: g.src, ket: g.ket || 'Foto kami' }));
    ada(A.rsvp, 'rsvp');
    if (ada(A.ucapan, 'ucapan')) D.doa = A.ucapan.daftar.slice();
    if (ada(A.kado, 'kado')) D.kado = { bank: A.kado.rekening?.bank ?? '', nomor: A.kado.rekening?.nomor ?? '', atasNama: A.kado.rekening?.atasNama ?? '', alamat: A.kado.alamat };
    if (!A.foto.contoh) D.foto = (_, siapa) => { const i = siapa === 'wanita' ? 0 : 1; return A.foto.potong ? A.foto.potong[i] : (kartu[i] ??= kartuFoto(i)); };
  }
  const gaya = document.createElement('style');
  gaya.textContent = `a[href$="#tanpa-peta"]{display:none!important}${tanpa.map((b) => `[data-bagian="${b}"]`).join(',') || '.u-tak-ada'}{display:none!important}
.u-info{margin:0 0 14px;font-weight:600}.u-sesi{display:grid;gap:8px;margin:12px 0;padding:0;border:0;min-width:0}.u-sesi legend{padding:0;margin-bottom:4px;font-weight:700}.u-sesi label{display:flex;align-items:center;gap:10px;min-height:44px;cursor:pointer}.u-sesi input{width:22px;height:22px;flex:none}
.u-qr{width:fit-content;margin:18px auto 0;padding:14px;background:#fff;color:#222;text-align:center}.u-qr img{display:block;width:180px;height:180px}.u-qr figcaption{max-width:180px;margin-top:8px;font-size:15px;line-height:1.35}
.u-bisu{position:fixed;z-index:900;right:12px;bottom:calc(12px + env(safe-area-inset-bottom));width:44px;height:44px;padding:10px;border:1.5px solid currentColor;background:#fffaf0;color:#2a2430;cursor:pointer}.u-bisu svg{display:block;width:100%;height:100%}html:not(.terbuka) .u-bisu{display:none}`;
  document.head.append(gaya);

  let bisu = false;
  /* Lagu undangan: dimulai saat tamu membuka, ikut tombol suara. */
  const lagu = A?.musik ? Object.assign(new Audio(), { src: A.musik, loop: true, preload: 'none' }) : null; let pakaiTombol = false, jedaTab = false;
  const mainLagu = () => { if (lagu && !bisu) lagu.play().catch(() => {}); };
  document.addEventListener('visibilitychange', () => { if (!lagu) return; if (document.hidden && !lagu.paused) { lagu.pause(); jedaTab = true; } else if (!document.hidden && jedaTab) { jedaTab = false; mainLagu(); } });

  const kirim = async (alamat, kepala, isi) => {
    try {
      const f = new FormData(); Object.entries(isi).forEach(([k, v]) => f.set(k, v));
      const r = await fetch(alamat, { method: 'POST', body: f, headers: { [kepala]: '1' } }); const j = await r.json().catch(() => ({}));
      return j.ok ? '' : j.galat || j.alasan || 'Gagal mengirim. Coba lagi.';
    } catch { return 'Koneksi bermasalah. Coba lagi.'; }
  };
  const sebagaiInfo = (form, teks) => { const p = document.createElement('p'); p.className = 'u-info'; p.textContent = teks; form.before(p); return p; };
  /** QR hanya untuk tamu yang menyatakan hadir. */
  let hadirKini = false;
  const pasangQr = (form) => {
    /* Induk mengganti objeknya saat data baru datang, jadi dibaca ulang di sini. */
    const url = ((parent !== window && parent.__undangan) || J).data.rsvp?.qrUrl; const lama = document.querySelector('.u-qr-rsvp');
    if (!url || !hadirKini) { lama?.remove(); return; } if (lama) return;
    const g = document.createElement('figure'); g.className = 'u-qr u-qr-rsvp'; const i = new Image(180, 180); i.src = url; i.alt = 'Kode QR check-in'; const k = document.createElement('figcaption'); k.textContent = 'Tunjukkan kode ini kepada penerima tamu.'; g.append(i, k); form.after(g);
  };

  const kurangi = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let ctx = null;
  const U = {
    kurangi,
    $: (s, a = document) => a.querySelector(s), $$: (s, a = document) => [...a.querySelectorAll(s)],
    /** Teks tamu selalu lewat sini atau textContent, jangan innerHTML mentah. */
    aman: (t) => String(t).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`),
    /** Panggil sekali saat gestur berhasil ATAU tombol cadangan ditekan. Animasi pembuka milik template. */
    buka(ms = 0) {
      const h = document.documentElement;
      if (h.classList.contains('membuka') || h.classList.contains('terbuka')) return;
      h.classList.add('membuka'); mainLagu();
      const selesai = () => {
        h.classList.remove('membuka'); h.classList.add('terbuka');
        const p = document.getElementById('pembuka'); if (p) { p.inert = true; p.hidden = true; }
        const m = document.getElementById('isi'); if (m) m.inert = false;
        scrollTo(0, 0); U.tampak(); pelengkap(); dispatchEvent(new Event('terbuka'));
      };
      setTimeout(selesai, kurangi ? 0 : ms);
    },
    /** Kelas .tampak sekali saat masuk layar; .hidup selama terlihat (hentikan animasi berat di luar layar). */
    tampak() {
      const a = new IntersectionObserver((d) => d.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('tampak'); a.unobserve(e.target); } }), { rootMargin: '0px 0px -14% 0px' });
      const b = new IntersectionObserver((d) => d.forEach((e) => e.target.classList.toggle('hidup', e.isIntersecting)), { rootMargin: '10% 0px' });
      U.$$('section[data-bagian], [data-muncul]').forEach((x) => { a.observe(x); b.observe(x); });
    },
    /** cb({hari,jam,menit,detik,lewat}) tiap detik. */
    hitung(cb) {
      const t = new Date(D.mulai).getTime();
      const f = () => { const s = Math.max(0, Math.floor((t - Date.now()) / 1000)); cb({ hari: Math.floor(s / 86400), jam: Math.floor(s / 3600) % 24, menit: Math.floor(s / 60) % 60, detik: s % 60, lewat: s === 0 }); };
      f(); return setInterval(f, 1000);
    },
    dua: (n) => String(n).padStart(2, '0'),
    /** Kecilkan huruf sampai kata terpanjang muat, supaya nama tidak terpecah di tengah kata. */
    muatkan(...daftar) {
      const f = () => daftar.flat().forEach((e) => {
        if (!e || !e.clientWidth) return;
        e.style.fontSize = ''; e.style.overflowWrap = 'normal'; e.style.wordBreak = 'normal';
        let s = parseFloat(getComputedStyle(e).fontSize);
        /* Yang diukur lebar tiap kata, bukan scrollWidth: hiasan miring di dalam judul ikut terhitung di sana. */
        const g = getComputedStyle(e); const ruang = e.clientWidth - parseFloat(g.paddingLeft) - parseFloat(g.paddingRight);
        const kelebihan = () => {
          const w = document.createTreeWalker(e, NodeFilter.SHOW_TEXT); let n;
          while ((n = w.nextNode())) for (const m of n.textContent.matchAll(/\S+/g)) { const r = document.createRange(); r.setStart(n, m.index); r.setEnd(n, m.index + m[0].length); if (r.getBoundingClientRect().width > ruang) return true; }
          return false;
        };
        const awal = s; while (kelebihan() && s > 13) { s *= 0.95; e.style.fontSize = `${s.toFixed(1)}px`; }
        /* Sedikit lebih kecil dari pas, karena lebar kata dibulatkan peramban. */
        if (s < awal) e.style.fontSize = `${(s * 0.96).toFixed(1)}px`;
        e.style.overflowWrap = 'anywhere';
      });
      f(); document.fonts?.ready.then(f); addEventListener('terbuka', f); addEventListener('resize', f);
    },
    /** Tombol salin: status ditulis ke elemen `status` (role=status). */
    salin(tombol, teks, status, pesan = 'Tersalin.') {
      tombol.addEventListener('click', async () => {
        try { await navigator.clipboard.writeText(teks); status.textContent = pesan; } catch { status.textContent = `Salin manual: ${teks}`; }
      });
    },
    /** form berisi radio name=hadir (ya|tidak) dan select name=jumlah. cb({hadir, jumlah}) hanya bila valid. */
    rsvp(form, status, cb) {
      form.noValidate = true; const R = A?.rsvp; let sibuk = false; const contoh = !R || A.pratinjau;
      const kirimTeks = (h) => (h ? `Terima kasih, ${D.tamu}. Sampai jumpa di hari bahagia.` : `Terima kasih sudah memberi kabar, ${D.tamu}.`);
      if (R && !A.pratinjau && (!R.tokenRsvp || !R.bisaRsvp)) {
        form.hidden = true; form.style.display = 'none'; sebagaiInfo(form, R.tokenRsvp ? 'Batas konfirmasi sudah lewat. Silakan hubungi keluarga mempelai.' : 'Ini undangan umum. Konfirmasi hadir hanya lewat tautan pribadi dari mempelai.');
      }
      let pilihan = null; const jumlah = form.elements.namedItem('jumlah'); const radio = (v) => form.querySelector(`input[name="hadir"][value="${v}"]`);
      if (R) {
        if (jumlah) { const n = Math.max(1, R.kuota); jumlah.replaceChildren(...Array.from({ length: n }, (_, i) => new Option(`${i + 1} orang`, String(i + 1)))); if (n === 1) { const l = jumlah.closest('label') || (jumlah.id && form.querySelector(`label[for="${jumlah.id}"]`)); if (l) l.hidden = true, l.style.display = 'none'; jumlah.style.display = 'none'; } }
        if (R.batasTeks && (contoh || (R.tokenRsvp && R.bisaRsvp))) sebagaiInfo(form, `Mohon kabari kami sebelum ${R.batasTeks}.`);
        if (R.sesi.length > 1) {
          pilihan = document.createElement('fieldset'); pilihan.className = 'u-sesi'; const l = document.createElement('legend'); l.textContent = 'Acara yang dihadiri'; pilihan.append(l);
          R.sesi.forEach((s) => { const e = document.createElement('label'); const i = document.createElement('input'); i.type = 'checkbox'; i.value = s.id; i.checked = !s.jawaban || s.jawaban.status === 'hadir'; e.append(i, `${s.nama}, ${s.jam}`); pilihan.append(e); });
          pilihan.hidden = true; const tombol = form.querySelector('button[type="submit"], button:not([type])'); let t = tombol; while (t && t.parentElement !== form) t = t.parentElement; form.insertBefore(pilihan, t);
          form.addEventListener('change', (e) => {
            pilihan.hidden = !radio('ya')?.checked; const kotak = [...pilihan.querySelectorAll('input')];
            /* Baru memilih hadir: semua acara tercentang dulu, tamu tinggal menghapus yang tidak diikuti. */
            if (e.target.name === 'hadir' && !pilihan.hidden && !kotak.some((x) => x.checked)) kotak.forEach((x) => { x.checked = true; });
          });
        }
        const lama = R.sesi.filter((s) => s.jawaban); const h = lama.find((s) => s.jawaban.status === 'hadir');
        if (lama.length) { const r = radio(h ? 'ya' : 'tidak'); if (r) r.checked = true; if (h && jumlah) jumlah.value = String(Math.min(R.kuota, h.jawaban.jumlah)); if (pilihan) pilihan.hidden = !h; hadirKini = Boolean(h); addEventListener('terbuka', () => { status.textContent = 'Konfirmasi Anda sudah kami terima. Kirim ulang bila ada perubahan.'; if (h) cb?.({ hadir: true, jumlah: h.jawaban.jumlah }); pasangQr(form); }); }
        addEventListener('undangan-baru', () => pasangQr(form));
      }
      form.addEventListener('submit', async (e) => {
        e.preventDefault(); if (sibuk) return; const f = new FormData(form); const h = f.get('hadir'); const n = Number(f.get('jumlah') || 1);
        if (!h) { status.textContent = 'Pilih hadir atau berhalangan dulu.'; return; }
        const pilih = pilihan ? [...pilihan.querySelectorAll('input:checked')].map((x) => x.value) : null;
        if (h === 'ya' && pilih && !pilih.length) { status.textContent = 'Pilih minimal satu acara yang dihadiri.'; return; }
        if (!contoh) {
          const isi = { token: R.tokenRsvp }; R.sesi.forEach((s) => { isi[`session_${s.id}`] = s.id; isi[`status_${s.id}`] = h === 'ya' && (!pilih || pilih.includes(s.id)) ? 'hadir' : 'tidak'; isi[`jumlah_${s.id}`] = String(n); });
          sibuk = true; status.textContent = 'Mengirim…'; const galat = await kirim('/api/rsvp', 'x-rsvp-json', isi); sibuk = false;
          if (galat) { status.textContent = galat; return; }
          hadirKini = h === 'ya'; pasangQr(form); J.segarkan?.();
        }
        status.textContent = kirimTeks(h === 'ya') + (A?.pratinjau ? ' (Pratinjau, tidak dikirim.)' : ''); cb?.({ hadir: h === 'ya', jumlah: n });
      });
    },
    /** form berisi textarea name=pesan. cb({nama, pesan}) */
    doa(form, status, cb) {
      form.noValidate = true; const V = A?.ucapan; const contoh = !V || A.pratinjau; let sibuk = false;
      if (V && !A.pratinjau && !V.token) { form.hidden = true; form.style.display = 'none'; sebagaiInfo(form, 'Ini undangan umum. Doa bisa dikirim lewat tautan pribadi dari mempelai.'); }
      form.addEventListener('submit', async (e) => {
        e.preventDefault(); if (sibuk) return; const t = String(new FormData(form).get('pesan') || '').trim().slice(0, 400);
        if (t.length < 3) { status.textContent = 'Tulis doa minimal 3 huruf.'; return; }
        if (!contoh) {
          sibuk = true; status.textContent = 'Mengirim…'; const galat = await kirim('/api/ucapan', 'x-ucapan-json', { token: V.token, slug: V.slug || '', pesan: t }); sibuk = false;
          if (galat) { status.textContent = galat; return; }
        }
        const x = { nama: D.tamu, pesan: t }; D.doa.unshift(x); form.reset(); status.textContent = 'Terima kasih, doa Anda sudah masuk.' + (A?.pratinjau ? ' (Pratinjau, tidak dikirim.)' : ''); cb?.(x);
      });
    },
    ics(s) {
      const z = (d) => new Date(d).toISOString().replace(/[-:]|\.\d+/g, ''); const akhir = new Date(new Date(s.iso).getTime() + 7200000);
      const t = `BEGIN:VCALENDAR\r\nVERSION:2.0\r\nPRODID:-//Nusainvite//ID\r\nBEGIN:VEVENT\r\nUID:${z(s.iso)}@nusainvite\r\nDTSTAMP:${z(Date.now())}\r\nDTSTART:${z(s.iso)}\r\nDTEND:${z(akhir)}\r\nSUMMARY:${s.nama} ${D.nama1} & ${D.nama2}\r\nLOCATION:${s.tempat}\r\nEND:VEVENT\r\nEND:VCALENDAR`;
      const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([t], { type: 'text/calendar' })); a.download = `${s.nama}.ics`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    },
    /** Nada pendek (hanya setelah sentuhan). tipe: sine|triangle|square|sawtooth */
    nada(f = 440, dur = 0.25, vol = 0.08, tipe = 'triangle', tunda = 0) {
      if (bisu) return;
      try {
        ctx ??= new AudioContext(); if (ctx.state === 'suspended') ctx.resume();
        const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + tunda;
        o.type = tipe; o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0004, t + dur);
        o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + dur + 0.05);
      } catch { /* suara tidak tersedia */ }
    },
    /** Tombol bisu: aria-pressed diatur di sini. */
    tombolSuara(b) { pakaiTombol = true; b.setAttribute('aria-pressed', 'true'); b.setAttribute('aria-label', 'Suara'); b.addEventListener('click', () => { bisu = !bisu; b.setAttribute('aria-pressed', String(!bisu)); if (bisu) lagu?.pause(); else mainLagu(); }); },
    /** Bingkai animasi yang hanya berjalan saat `el` terlihat dan tab aktif. f(dt, t). Kembalikan false dari f untuk berhenti. */
    putar(el, f) {
      let id = 0, lalu = 0, lihat = false;
      const j = (t) => { const dt = Math.min(0.05, (t - lalu) / 1000 || 0.016); lalu = t; if (f(dt, t / 1000) === false) { id = 0; return; } id = requestAnimationFrame(j); };
      const atur = () => { cancelAnimationFrame(id); id = 0; if (lihat && !document.hidden) { lalu = performance.now(); if (kurangi) f(0.016, 0); else id = requestAnimationFrame(j); } };
      new IntersectionObserver((e) => { lihat = e.at(-1).isIntersecting; atur(); }).observe(el); document.addEventListener('visibilitychange', atur); return atur;
    },
    acak(benih) { let s = benih >>> 0 || 1; return () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; },
  };
  /** Hal yang hanya ada di undangan asli: siaran langsung, QRIS, semua doa, dan tombol suara cadangan. */
  const pelengkap = () => {
    if (!A) return;
    document.querySelectorAll('a').forEach((a) => { if (/^@?$/.test(a.textContent.trim()) && /instagram/.test(a.href)) a.style.display = 'none'; });
    const live = A.acara?.liveUrl; const acara = document.querySelector('[data-bagian="acara"]');
    if (live && acara) { const peta = [...acara.querySelectorAll('a')].find((a) => /peta/i.test(a.textContent)); const l = peta ? peta.cloneNode(true) : document.createElement('a'); l.removeAttribute('id'); l.textContent = 'Tonton siaran langsung'; l.href = live; l.target = '_blank'; l.rel = 'noopener'; l.style.display = ''; if (peta) peta.after(l); else acara.append(l); }
    const kado = document.querySelector('[data-bagian="kado"]');
    if (A.kado?.qris && kado) { const g = document.createElement('figure'); g.className = 'u-qr'; const i = new Image(180, 180); i.src = A.kado.qris; i.alt = 'Kode QRIS'; i.style.objectFit = 'contain'; const k = document.createElement('figcaption'); k.textContent = 'QRIS'; g.append(i, k); (kado.querySelector('[role="status"]') || kado.lastElementChild).before(g); }
    if (lagu && !pakaiTombol) { const b = document.createElement('button'); b.type = 'button'; b.className = 'u-bisu'; b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4Z" fill="currentColor"/><path d="M16 8.5a5 5 0 0 1 0 7" fill="none" stroke="currentColor" stroke-width="1.8"/></svg>'; document.body.append(b); U.tombolSuara(b); }
  };
  window.D = D; window.U = U;
})();
