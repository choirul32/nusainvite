/* Fondasi bersama prototipe HTML: data contoh, hitung mundur, RSVP, doa, salin, kalender, bunyi. Tanpa pustaka.
   Prototipe tidak mengirim data ke mana pun. Tampilan sepenuhnya milik tiap template. */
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
  const kurangi = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let ctx = null, bisu = false;
  const U = {
    kurangi,
    $: (s, a = document) => a.querySelector(s), $$: (s, a = document) => [...a.querySelectorAll(s)],
    /** Teks tamu selalu lewat sini atau textContent, jangan innerHTML mentah. */
    aman: (t) => String(t).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`),
    /** Panggil sekali saat gestur berhasil ATAU tombol cadangan ditekan. Animasi pembuka milik template. */
    buka(ms = 0) {
      const h = document.documentElement;
      if (h.classList.contains('membuka') || h.classList.contains('terbuka')) return;
      h.classList.add('membuka');
      const selesai = () => {
        h.classList.remove('membuka'); h.classList.add('terbuka');
        const p = document.getElementById('pembuka'); if (p) { p.inert = true; p.hidden = true; }
        const m = document.getElementById('isi'); if (m) m.inert = false;
        scrollTo(0, 0); U.tampak(); dispatchEvent(new Event('terbuka'));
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
    /** Tombol salin: status ditulis ke elemen `status` (role=status). */
    salin(tombol, teks, status, pesan = 'Tersalin.') {
      tombol.addEventListener('click', async () => {
        try { await navigator.clipboard.writeText(teks); status.textContent = pesan; } catch { status.textContent = `Salin manual: ${teks}`; }
      });
    },
    /** form berisi radio name=hadir (ya|tidak) dan select name=jumlah. cb({hadir, jumlah}) hanya bila valid. */
    rsvp(form, status, cb) {
      form.noValidate = true;
      form.addEventListener('submit', (e) => {
        e.preventDefault(); const f = new FormData(form); const h = f.get('hadir');
        if (!h) { status.textContent = 'Pilih hadir atau berhalangan dulu.'; return; }
        status.textContent = h === 'ya' ? `Terima kasih, ${D.tamu}. Sampai jumpa di hari bahagia.` : `Terima kasih sudah memberi kabar, ${D.tamu}.`;
        cb?.({ hadir: h === 'ya', jumlah: Number(f.get('jumlah') || 1) });
      });
    },
    /** form berisi textarea name=pesan. cb({nama, pesan}) */
    doa(form, status, cb) {
      form.noValidate = true;
      form.addEventListener('submit', (e) => {
        e.preventDefault(); const t = String(new FormData(form).get('pesan') || '').trim();
        if (t.length < 3) { status.textContent = 'Tulis doa minimal 3 huruf.'; return; }
        const x = { nama: D.tamu, pesan: t.slice(0, 400) }; D.doa.unshift(x); form.reset(); status.textContent = 'Terima kasih, doa Anda sudah masuk.'; cb?.(x);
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
    tombolSuara(b) { b.setAttribute('aria-pressed', 'true'); b.setAttribute('aria-label', 'Suara'); b.addEventListener('click', () => { bisu = !bisu; b.setAttribute('aria-pressed', String(!bisu)); }); },
    /** Bingkai animasi yang hanya berjalan saat `el` terlihat dan tab aktif. f(dt, t). Kembalikan false dari f untuk berhenti. */
    putar(el, f) {
      let id = 0, lalu = 0, lihat = false;
      const j = (t) => { const dt = Math.min(0.05, (t - lalu) / 1000 || 0.016); lalu = t; if (f(dt, t / 1000) === false) { id = 0; return; } id = requestAnimationFrame(j); };
      const atur = () => { cancelAnimationFrame(id); id = 0; if (lihat && !document.hidden) { lalu = performance.now(); if (kurangi) f(0.016, 0); else id = requestAnimationFrame(j); } };
      new IntersectionObserver((e) => { lihat = e.at(-1).isIntersecting; atur(); }).observe(el); document.addEventListener('visibilitychange', atur); return atur;
    },
    acak(benih) { let s = benih >>> 0 || 1; return () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; },
  };
  window.D = D; window.U = U;
})();
