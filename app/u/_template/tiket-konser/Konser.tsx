'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { AVATAR_1, AVATAR_2, GALERI_BAWAAN } from './gambar';
import { PANGGUNG_SVG } from './panggung';

/* Template: Tiket Konser — "Malam Konser".
   Bagian server (tiket-konser.tsx) sudah menyusun semua teks dan URL; komponen ini hanya
   memegang interaksi: sobek tiket, hitung mundur, musik, lightbox, salin rekening, dan
   pengiriman form RSVP/ucapan (form POST biasa, jadi tetap jalan tanpa JS).
   Props yang menyeberang ke client harus serializable — tidak ada fungsi di sini. */

export type SesiKonser = {
  id: string;
  nama: string;
  waktuTeks: string;
  tanggalPendek: string;
  jam: string;
  mulai: string;
  selesai: string;
  lokasi: string;
  jawaban: { status: 'hadir' | 'tidak'; jumlah: number } | null;
};

export type DataKonser = {
  nama1: string;
  nama2: string;
  tagline: string;
  quoteTeks: string;
  quoteSumber: string;
  mempelai1: { nama: string; ortu: string; ig: string };
  mempelai2: { nama: string; ortu: string; ig: string };
  tamu: { nama: string; kategori: string; kuota: number; nomorMeja: string; qrUrl: string | null } | null;
  sesi: SesiKonser[];
  kisah: { tahun: string; judul: string; teks: string }[];
  ucapan: { id: string; nama: string; pesan: string; waktu: string }[];
  mapsUrl: string;
  liveUrl: string;
  videoUrl: string;
  dresscode: string;
  protokol: string;
  parkir: string;
  rekening: { bank: string; nomor: string; atasNama: string } | null;
  kadoAlamat: string;
  qrisUrl: string | null;
  quotePenutup: string;
  musikLabel: string;
  musik: string | null;
  fotoM1: string | null;
  fotoM2: string | null;
  galeri: { src: string; ket: string }[];
  aksiRsvp: { aksi: string; kunci: string } | null;
  aksiUcapan: { aksi: string; kunci: string } | null;
  bisaRsvp: boolean;
  batasRsvpTeks: string | null;
  statusRsvp: string | null;
  statusUcapan: string | null;
  slug: string | null;
  pratinjau: boolean;
};

type Fase = 'tutup' | 'sobek' | 'buka' | 'selesai';

const DOCK = [
  { id: 'sec-tiket', nama: 'Tiket' },
  { id: 'sec-mempelai', nama: 'Mempelai' },
  { id: 'sec-jadwal', nama: 'Jadwal' },
  { id: 'sec-kisah', nama: 'Kisah' },
  { id: 'sec-rsvp', nama: 'RSVP' },
];

function salinIso(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
}

function unduhIcs(judul: string, mulai: string, selesai: string, lokasi: string) {
  const ics = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'BEGIN:VEVENT',
    `SUMMARY:${judul}`,
    `DTSTART:${salinIso(mulai)}`,
    `DTEND:${salinIso(selesai)}`,
    `LOCATION:${lokasi}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');
  const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'undangan-konser.ics';
  a.click();
  URL.revokeObjectURL(url);
}

export default function Konser({ data: d }: { data: DataKonser }) {
  const [fase, setFase] = useState<Fase>(d.pratinjau ? 'selesai' : 'tutup');
  const [musikAktif, setMusikAktif] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [lightbox, setLightbox] = useState<{ src: string; ket: string } | null>(null);
  const [sisa, setSisa] = useState<number | null>(null);
  const [aktif, setAktif] = useState('sec-tiket');
  const [dragY, setDragY] = useState<number | null>(null);

  const akar = useRef<HTMLDivElement | null>(null);
  const audio = useRef<HTMLAudioElement | null>(null);
  const audioCtx = useRef<AudioContext | null>(null);
  const chordTimer = useRef<ReturnType<typeof setInterval> | null>(null);

  const tutup = d.nama1 && d.nama2 ? `${d.nama1} & ${d.nama2}` : 'Mempelai';
  const sesiAwal = d.sesi[0] ?? null;
  const galeri = d.galeri.length > 0
    ? d.galeri
    : GALERI_BAWAAN.map((src, i) => ({ src, ket: ['Harmoni Awal', 'Langit Senja', 'Restu Keluarga'][i] ?? `Foto ${i + 1}` }));

  /* ---------- Hitung mundur (mulai dari 0 supaya HTML server stabil) ---------- */
  useEffect(() => {
    const kini = Date.now();
    const depan = d.sesi.map((s) => new Date(s.mulai).getTime()).filter((t) => Number.isFinite(t) && t > kini).sort((a, b) => a - b)[0];
    const tujuan = depan ?? (d.sesi.length > 0 ? new Date(d.sesi[d.sesi.length - 1].mulai).getTime() : NaN);
    if (!Number.isFinite(tujuan)) return;
    const hitung = () => setSisa(Math.max(0, tujuan - Date.now()));
    hitung();
    const jam = setInterval(hitung, 1000);
    return () => clearInterval(jam);
  }, [d.sesi]);

  /* ---------- Audio: MP3 dari tuan rumah, atau ambience WebAudio bawaan ---------- */
  function ctx() {
    if (!audioCtx.current) {
      const AC = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AC) return null;
      audioCtx.current = new AC();
    }
    if (audioCtx.current.state === 'suspended') void audioCtx.current.resume();
    return audioCtx.current;
  }

  function derau(c: AudioContext, detik: number) {
    const buf = c.createBuffer(1, Math.floor(c.sampleRate * detik), c.sampleRate);
    const isi = buf.getChannelData(0);
    for (let i = 0; i < isi.length; i++) isi[i] = (Math.random() * 2 - 1) * (Math.random() < 0.08 ? 1 : 0.35);
    return buf;
  }

  function bunyiSobek() {
    const c = ctx();
    if (!c) return;
    const now = c.currentTime;
    const src = c.createBufferSource();
    src.buffer = derau(c, 0.42);
    const bp = c.createBiquadFilter();
    bp.type = 'bandpass';
    bp.Q.value = 0.9;
    bp.frequency.setValueAtTime(1600, now);
    bp.frequency.linearRampToValueAtTime(3600, now + 0.38);
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.exponentialRampToValueAtTime(0.5, now + 0.03);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.42);
    src.connect(bp);
    bp.connect(g);
    g.connect(c.destination);
    src.start(now);
  }

  function bunyiMulai() {
    const c = ctx();
    if (!c) return;
    const now = c.currentTime;
    [0.15, 0.4, 0.65].forEach((t) => {
      const o = c.createOscillator();
      const g = c.createGain();
      o.type = 'sine';
      o.frequency.setValueAtTime(130, now + t);
      o.frequency.exponentialRampToValueAtTime(42, now + t + 0.28);
      g.gain.setValueAtTime(0.55, now + t);
      g.gain.exponentialRampToValueAtTime(0.0001, now + t + 0.34);
      o.connect(g);
      g.connect(c.destination);
      o.start(now + t);
      o.stop(now + t + 0.36);
    });
    const crowd = c.createBufferSource();
    crowd.buffer = derau(c, 2.6);
    const lp = c.createBiquadFilter();
    lp.type = 'bandpass';
    lp.frequency.value = 900;
    lp.Q.value = 0.5;
    const cg = c.createGain();
    cg.gain.setValueAtTime(0.0001, now + 0.5);
    cg.gain.exponentialRampToValueAtTime(0.09, now + 1.3);
    cg.gain.exponentialRampToValueAtTime(0.0001, now + 3.0);
    crowd.connect(lp);
    lp.connect(cg);
    cg.connect(c.destination);
    crowd.start(now + 0.5);
  }

  function nadaAmbien() {
    const c = audioCtx.current;
    if (!c) return;
    const kunci = [
      [261.63, 329.63, 392.0, 493.88],
      [220.0, 261.63, 329.63, 392.0],
      [174.61, 220.0, 261.63, 349.23],
      [196.0, 246.94, 293.66, 392.0],
    ];
    const idx = Math.floor(Date.now() / 3200) % kunci.length;
    const now = c.currentTime;
    kunci[idx].forEach((freq, i) => {
      const osc = c.createOscillator();
      const gain = c.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + i * 0.12);
      gain.gain.setValueAtTime(0.0001, now + i * 0.12);
      gain.gain.exponentialRampToValueAtTime(0.025, now + i * 0.12 + 0.4);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.12 + 3.0);
      osc.connect(gain);
      gain.connect(c.destination);
      osc.start(now + i * 0.12);
      osc.stop(now + i * 0.12 + 3.1);
    });
  }

  function putarMusik(paksa = false) {
    if (paksa || !musikAktif) {
      if (d.musik && audio.current) void audio.current.play().catch(() => undefined);
      else {
        if (!ctx()) return;
        nadaAmbien();
        chordTimer.current = setInterval(nadaAmbien, 3200);
      }
      setMusikAktif(true);
    } else {
      if (d.musik && audio.current) audio.current.pause();
      if (chordTimer.current) clearInterval(chordTimer.current);
      chordTimer.current = null;
      setMusikAktif(false);
    }
  }

  useEffect(() => {
    return () => {
      if (chordTimer.current) clearInterval(chordTimer.current);
      if (audioCtx.current) void audioCtx.current.close().catch(() => undefined);
    };
  }, []);

  /* ---------- Sobek tiket / kunci scroll selama sampul tertutup ---------- */
  useEffect(() => {
    if (d.pratinjau) return;
    document.documentElement.style.overflow = fase === 'tutup' ? 'hidden' : '';
    return () => {
      document.documentElement.style.overflow = '';
    };
  }, [fase, d.pratinjau]);

  function sobek() {
    if (fase !== 'tutup') return;
    setFase('sobek');
    bunyiSobek();
    if (navigator.vibrate) navigator.vibrate([18, 30, 12]);
    const cepat = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0.2 : 1;
    setTimeout(() => {
      setFase('buka');
      bunyiMulai();
      putarMusik(true);
    }, 450 * cepat);
    setTimeout(() => setFase('selesai'), 2000 * cepat);
  }

  function mulaiTarik(e: React.PointerEvent<HTMLButtonElement>) {
    if (fase !== 'tutup') return;
    setDragY(e.clientY);
    e.currentTarget.setPointerCapture(e.pointerId);
    e.currentTarget.classList.add('stub-dragging');
  }

  function tarik(e: React.PointerEvent<HTMLButtonElement>) {
    if (dragY === null || fase !== 'tutup') return;
    const dy = Math.max(0, e.clientY - dragY);
    e.currentTarget.style.transform = `translateY(${dy * 0.55}px) rotate(${Math.min(dy * 0.07, 7)}deg)`;
    if (dy > 80) {
      e.currentTarget.style.transform = '';
      setDragY(null);
      sobek();
    }
  }

  function selesaiTarik(e: React.PointerEvent<HTMLButtonElement>) {
    setDragY(null);
    e.currentTarget.classList.remove('stub-dragging');
    e.currentTarget.style.transform = '';
  }

  /* ---------- Partikel, reveal, dan dock aktif ---------- */
  useEffect(() => {
    const wadah = akar.current?.querySelector<HTMLElement>('#particles-container');
    if (!wadah || d.pratinjau) return;
    for (let i = 0; i < 24; i++) {
      const dot = document.createElement('span');
      dot.className = 'particle';
      const ukuran = Math.random() * 5 + 2;
      dot.style.width = `${ukuran}px`;
      dot.style.height = `${ukuran}px`;
      dot.style.left = `${Math.random() * 100}%`;
      dot.style.animationDuration = `${Math.random() * 10 + 9}s`;
      dot.style.animationDelay = `${Math.random() * 8}s`;
      wadah.appendChild(dot);
    }
    const pengamat = new IntersectionObserver(
      (masuk) => masuk.forEach((e) => { if (e.isIntersecting) e.target.classList.add('visible'); }),
      { threshold: 0.12 },
    );
    akar.current?.querySelectorAll('.reveal').forEach((el) => pengamat.observe(el));

    const padaScroll = () => {
      let kini = 'sec-tiket';
      DOCK.forEach(({ id }) => {
        const el = document.getElementById(id);
        if (el && window.scrollY >= el.offsetTop - 220) kini = id;
      });
      setAktif(kini);
    };
    window.addEventListener('scroll', padaScroll, { passive: true });
    return () => {
      pengamat.disconnect();
      window.removeEventListener('scroll', padaScroll);
    };
  }, [d.pratinjau]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2600);
    return () => clearTimeout(t);
  }, [toast]);

  async function salinRekening(nomor: string) {
    try {
      await navigator.clipboard.writeText(nomor.replace(/\s/g, ''));
      setToast(`Nomor rekening ${nomor} berhasil disalin!`);
    } catch {
      setToast('Clipboard diblokir. Salin manual: ' + nomor);
    }
  }

  const faseKelas = fase === 'sobek' ? 'torn' : fase === 'buka' ? 'torn open' : fase === 'selesai' ? 'torn open done' : '';
  const tutupGate = fase !== 'selesai';

  const detik = sisa === null ? 0 : Math.max(0, sisa);
  const cd = {
    hari: Math.floor(detik / 86_400_000),
    jam: Math.floor((detik % 86_400_000) / 3_600_000),
    menit: Math.floor((detik % 3_600_000) / 60_000),
    dtk: Math.floor((detik % 60_000) / 1000),
  };

  const ucapanChant = d.ucapan.slice(0, 8).map((u) => `♥ ${u.nama.toUpperCase()}: ${u.pesan}`);

  return (
    <div className="tk-akar" ref={akar}>
      {d.musik ? <audio ref={audio} src={d.musik} loop preload="none" /> : null}

      <div className="stage-ambient" aria-hidden="true">
        <div className="spotlight left" />
        <div className="spotlight right" />
        <div id="particles-container" />
      </div>

      <div className={`toast${toast ? ' show' : ''}`} role="status">{toast ?? 'Tersalin ke clipboard!'}</div>

      {tutupGate ? (
        <div className={`cover-gate ${faseKelas}`} id="coverGate">
          <div className="curtain l" aria-hidden="true" />
          <div className="curtain r" aria-hidden="true" />
          <div className="valance" aria-hidden="true" />
          <div className="gate-floor" aria-hidden="true" />
          <div className="gate-beam b1" aria-hidden="true" />
          <div className="gate-beam b2" aria-hidden="true" />
          <div className="gate-beam b3" aria-hidden="true" />

          <div className="cover-pass">
            <div className="pass-main">
              <div className="pass-head">
                <span className="live-dot">ADMIT ONE</span>
                <span>VIP · NO. {d.tamu ? d.tamu.kategori.toUpperCase() || 'TAMU' : 'UNDANGAN'}</span>
              </div>
              <div className="pass-poster">
                <div className="pass-kicker">NUSA LIVE PRESENTS</div>
                <h1 className="cover-names">
                  {d.nama1 || 'Mempelai'}<span className="amp">&amp;</span>{d.nama2 || 'Mempelai'}
                </h1>
                <div className="pass-tour">{d.tagline || 'THE SYMPHONY OF LOVE'}</div>
              </div>
              <div className="pass-grid">
                <div><div className="pass-k">DATE</div><div className="pass-v">{sesiAwal?.tanggalPendek ?? '--.--.--'}</div></div>
                <div><div className="pass-k">GATE</div><div className="pass-v">{sesiAwal?.jam ?? '--:--'}</div></div>
                <div><div className="pass-k">SEAT</div><div className="pass-v">{d.tamu?.nomorMeja || d.tamu?.kategori || 'FREE'}</div></div>
              </div>
              <div className="pass-guest">
                <div className="cover-guest-label">Pemegang Tiket</div>
                <div className="cover-guest-name">{d.tamu?.nama || 'Keluarga Besar & Sahabat VIP'}</div>
              </div>
            </div>
            <button
              className="pass-stub"
              type="button"
              aria-label="Sobek tiket dan buka undangan"
              onPointerDown={mulaiTarik}
              onPointerMove={tarik}
              onPointerUp={selesaiTarik}
              onPointerCancel={selesaiTarik}
              onClick={sobek}
            >
              <span className="stub-cut">
                <span className="stub-cta">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true"><circle cx="6" cy="6" r="3" /><circle cx="6" cy="18" r="3" /><path d="M8.1 8.1 20 20M8.1 15.9 20 4" /></svg>
                  Sobek di sini
                </span>
                <span className="stub-sub" style={{ display: 'block' }}>Tarik ke bawah atau ketuk untuk masuk</span>
              </span>
              <span className="stub-barcode" aria-hidden="true" />
            </button>
          </div>
        </div>
      ) : null}

      <main className="stage-wrapper">
        <div className="top-bar">
          <span className={`stub-chip${fase === 'selesai' ? ' show' : ''}`} aria-live="polite">
            <span className="stub-chip-k">ADMIT ONE</span>
            <span className="stub-chip-v">{d.tamu?.nama || 'Tamu VIP'}</span>
          </span>
          <button className={`music-pill${musikAktif ? ' playing' : ''}`} type="button" title="Putar / Jeda Musik Latar" onClick={() => putarMusik(false)}>
            <span className="lightstick" aria-hidden="true" />
            <span>{musikAktif ? 'Musik Aktif' : d.musikLabel || 'Putar Backsound'}</span>
          </button>
        </div>

        <section className="ticket-sheet hero-sheet reveal" id="sec-tiket">
          <div className="hero-poster">
            <div className="hero-badges">
              <span className="badge-vip">VIP FRONT ROW</span>
              <span className="badge-serial">TOUR 2026 · JKT-ID</span>
            </div>
            <div className="hero-tour-subtitle">{d.tagline || 'World Tour of Two Hearts'}</div>
            <h2 className="hero-title">
              {d.nama1 || 'Mempelai'}<span className="amp">&amp;</span>{d.nama2 || 'Mempelai'}
            </h2>
            <p className="hero-tagline">{d.quoteTeks || 'Dua nada yang berbeda akhirnya berpadu dalam satu simfoni. Kami mengundang Anda hadir menjadi saksi konser cinta terindah kami.'}</p>
          </div>

          <div className="hero-stage" dangerouslySetInnerHTML={{ __html: PANGGUNG_SVG }} />

          <div className="ticket-meta-grid">
            <div className="meta-cell"><div className="meta-k">Tanggal</div><div className="meta-v">{sesiAwal?.tanggalPendek ?? '--'}</div></div>
            <div className="meta-cell"><div className="meta-k">Gate Open</div><div className="meta-v">{sesiAwal?.jam ?? '--'}</div></div>
            <div className="meta-cell"><div className="meta-k">Section</div><div className="meta-v">{d.tamu?.kategori?.toUpperCase() || 'ROYAL VIP'}</div></div>
            <div className="meta-cell"><div className="meta-k">Seat</div><div className="meta-v">{d.tamu?.nomorMeja || 'FREE'}</div></div>
          </div>

          <div className="perforation"><div className="perforation-line" /></div>

          <div className="countdown-box">
            <div className="countdown-label">Showtime dalam</div>
            <div className="led-board" role="timer" aria-live="off">
              {[{ n: cd.hari, u: 'Hari' }, { n: cd.jam, u: 'Jam' }, { n: cd.menit, u: 'Menit' }, { n: cd.dtk, u: 'Detik' }].map((s) => (
                <div className="cd-item" key={s.u}>
                  <div className="cd-num">{String(s.n).padStart(2, '0')}</div>
                  <div className="cd-unit">{s.u}</div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="ticket-sheet reveal" id="sec-mempelai">
          <div className="sec-pad">
            <div className="sec-kicker">Main Headliners</div>
            <h3 className="sec-heading">Bintang Utama Panggung</h3>
            <p className="sec-desc">Dengan memohon rahmat dan ridho Allah SWT, perkenankan kami memperkenalkan dua insan yang akan melangsungkan pernikahan:</p>

            <div className="headliner-grid">
              {[
                { p: d.mempelai1, nama: d.nama1, foto: d.fotoM1, bawaan: AVATAR_1, peran: 'Lead Vocal • Mempelai Wanita' },
                { p: d.mempelai2, nama: d.nama2, foto: d.fotoM2, bawaan: AVATAR_2, peran: 'Music Director • Mempelai Pria' },
              ].map((o) => (
                <article className="artist-card" key={o.peran}>
                  <img className="artist-avatar" src={o.foto || o.bawaan} alt={o.p.nama || o.nama || 'Mempelai'} />
                  <div>
                    <div className="artist-role">{o.peran}</div>
                    <h4 className="artist-name">{o.p.nama || o.nama || '—'}</h4>
                    {o.p.ortu ? <p className="artist-parents">{o.p.ortu}</p> : null}
                    {o.p.ig ? (
                      <a className="artist-ig" href={`https://instagram.com/${o.p.ig.replace(/^@/, '')}`} target="_blank" rel="noreferrer noopener">{o.p.ig}</a>
                    ) : null}
                  </div>
                </article>
              ))}
            </div>

          </div>
        </section>

        <section className="ticket-sheet screen-sheet reveal" id="sec-jadwal">
          <div className="sec-pad">
            <div className="sec-kicker">Official Setlist &amp; Venue</div>
            <h3 className="sec-heading">Susunan Pertunjukan</h3>
            <p className="sec-desc">Pastikan tiket Anda siap sebelum pintu gerbang dibuka. Berikut jadwal lengkap rangkaian acara kami:</p>

            {d.sesi.length === 0 ? (
              <p className="set-meta">Jadwal acara akan diumumkan oleh tuan rumah.</p>
            ) : d.sesi.map((s, i) => (
              <div className={`setlist-item${i % 2 === 1 ? ' encore' : ''}`} key={s.id}>
                <div className="track-no">{String(i + 1).padStart(2, '0')}</div>
                <div className="track-body">
                  <span className="set-badge">Live Session · Track {String(i + 1).padStart(2, '0')}</span>
                  <h4 className="set-title">{s.nama}</h4>
                  <div className="set-meta">
                    <strong>{s.waktuTeks}</strong><br />
                    {s.lokasi ? <em>{s.lokasi}</em> : null}
                    {s.jawaban ? (
                      <div style={{ marginTop: 6, fontWeight: 700, color: s.jawaban.status === 'hadir' ? '#2f7a5e' : '#a83c56' }}>
                        Jawaban Anda: {s.jawaban.status === 'hadir' ? `hadir, ${s.jawaban.jumlah} orang` : 'tidak bisa hadir'}
                      </div>
                    ) : null}
                  </div>
                  <div className="set-actions">
                    {d.mapsUrl ? (
                      <a className="btn-mini" href={d.mapsUrl} target="_blank" rel="noreferrer noopener">📍 Buka Google Maps</a>
                    ) : null}
                    <button className="btn-mini" type="button" onClick={() => unduhIcs(`${s.nama} — ${tutup}`, s.mulai, s.selesai, s.lokasi || 'Lokasi acara')}>📅 Simpan Kalender</button>
                  </div>
                </div>
              </div>
            ))}

            {d.liveUrl || d.videoUrl ? (
              <div className="set-actions" style={{ marginTop: 14 }}>
                {d.liveUrl ? <a className="btn-mini" href={d.liveUrl} target="_blank" rel="noreferrer noopener">▶ Siaran langsung</a> : null}
                {d.videoUrl ? <a className="btn-mini" href={d.videoUrl} target="_blank" rel="noreferrer noopener">🎬 Video acara</a> : null}
              </div>
            ) : null}
          </div>
        </section>

        <section className="ticket-sheet reveal" id="sec-kisah">
          <div className="sec-pad">
            <div className="sec-kicker">Tour Dates · Discography of Us</div>
            <h3 className="sec-heading">Perjalanan Tur Cinta</h3>
            <p className="sec-desc">Babak-babak perjalanan yang membawa kami hingga ke panggung pelaminan hari ini.</p>

            <div className="timeline">
              {d.kisah.map((k, i) => (
                <div className={`tl-node${i === d.kisah.length - 1 ? ' finale' : ''}`} key={`${k.tahun}-${i}`}>
                  {i === d.kisah.length - 1 ? <span className="tl-stamp" aria-hidden="true">Sold Out</span> : null}
                  <div className="tl-year"><b>{k.tahun}</b><span>{i === 0 ? 'Opening Night' : i === d.kisah.length - 1 ? 'Grand Finale' : 'Tour Stop'}</span></div>
                  <div className="tl-title">{k.judul}</div>
                  {k.teks ? <div className="tl-text">{k.teks}</div> : null}
                </div>
              ))}
            </div>

            <div style={{ marginTop: 22 }}>
              <div className="sec-kicker">Backstage &amp; Soundcheck</div>
              <h4 className="sec-heading" style={{ fontSize: 24 }}>Galeri Momen</h4>
              <div className="gallery-grid">
                {galeri.map((g, i) => (
                  <div className="gal-card" key={i} role="button" tabIndex={0} onClick={() => setLightbox(g)} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') setLightbox(g); }}>
                    <img src={g.src} alt={g.ket || `Foto ${i + 1}`} loading="lazy" />
                    {g.ket ? <div className="gal-cap">{g.ket}</div> : null}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="ticket-sheet screen-sheet reveal" id="sec-hadiah">
          <div className="sec-pad">
            <div className="sec-kicker">Audience Dress Code &amp; Gift</div>
            <h3 className="sec-heading">Panduan Tamu VIP</h3>
            <p className="sec-desc">Kenakan busana terbaik Anda agar selaras di foto bersama.</p>

            {d.dresscode ? (
              <div className="gift-card" style={{ background: 'linear-gradient(135deg, #162e58, #2b3f6b)' }}>
                <div className="gift-bank">DRESS CODE</div>
                <div className="gift-owner" style={{ fontSize: 15, marginTop: 4 }}>{d.dresscode}</div>
              </div>
            ) : null}

            {d.rekening?.nomor ? (
              <div className="gift-card">
                <div className="gift-bank">{d.rekening.bank || 'BANK'} • KADO DIGITAL</div>
                <div className="gift-rek">{d.rekening.nomor}</div>
                <div className="gift-owner">a.n. {d.rekening.atasNama || '—'}</div>
                <button className="btn-copy" type="button" onClick={() => salinRekening(d.rekening!.nomor)}>Salin Nomor Rekening</button>
              </div>
            ) : null}

            {d.qrisUrl ? (
              <div className="gift-card" style={{ textAlign: 'center' }}>
                <div className="gift-bank">QRIS</div>
                <img src={d.qrisUrl} alt="Kode QRIS" loading="lazy" style={{ width: '60%', maxWidth: 220, margin: '8px auto', display: 'block', borderRadius: 8 }} />
              </div>
            ) : null}

            {d.kadoAlamat ? (
              <div className="gift-card" style={{ background: 'linear-gradient(135deg, #2f7a5e, #1f5c46)' }}>
                <div className="gift-bank">ALAMAT KIRIM KADO</div>
                <div className="gift-owner" style={{ marginTop: 4 }}>{d.kadoAlamat}</div>
              </div>
            ) : null}

            {d.protokol || d.parkir ? (
              <div style={{ marginTop: 14 }}>
                {d.protokol ? <p className="sec-desc" style={{ whiteSpace: 'pre-wrap', marginBottom: 8 }}>{d.protokol}</p> : null}
                {d.parkir ? <p className="sec-desc" style={{ whiteSpace: 'pre-wrap' }}>🅿️ {d.parkir}</p> : null}
              </div>
            ) : null}
          </div>
        </section>

        <section className="ticket-sheet reveal" id="sec-rsvp">
          <div className="sec-pad">
            <div className="sec-kicker">Check-In &amp; Fan Chant</div>
            <h3 className="sec-heading">Konfirmasi Kehadiran</h3>
            <p className="sec-desc">Silakan lakukan check-in tiket Anda dan tinggalkan doa restu untuk kedua mempelai.</p>

            {d.statusRsvp ? (
              <div className="gift-card" style={{ background: d.statusRsvp === 'ok' ? '#2f7a5e' : '#7c2d41' }} role="status">
                <div className="gift-owner" style={{ margin: 0 }}>{d.statusRsvp === 'ok' ? 'RSVP tersimpan. Terima kasih!' : d.statusRsvp}</div>
              </div>
            ) : null}

            {!d.bisaRsvp || !d.aksiRsvp || d.pratinjau ? (
              <p className="sec-desc">
                {d.pratinjau
                  ? 'Pratinjau: form konfirmasi tidak aktif.'
                  : d.tamu
                    ? 'Batas perubahan RSVP sudah lewat atau acara belum dijadwalkan. Hubungi panitia untuk perubahan.'
                    : 'RSVP hanya bisa dikirim lewat tautan pribadi yang dikirim tuan rumah.'}
              </p>
            ) : (
              <form action={d.aksiRsvp.aksi} method="post">
                <input type="hidden" name="token" value={d.aksiRsvp.kunci} />
                {d.sesi.map((s) => (
                  <div className="form-group" key={s.id}>
                    <input type="hidden" name={`session_${s.id}`} value={s.id} />
                    <label className="form-label" htmlFor={`jumlah_${s.id}`}>{s.nama.toUpperCase()}</label>
                    <div className="set-actions" style={{ marginBottom: 8 }}>
                      <label className="form-label" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, margin: 0 }}>
                        <input type="radio" name={`status_${s.id}`} value="hadir" defaultChecked={s.jawaban?.status !== 'tidak'} required /> Hadir
                      </label>
                      <label className="form-label" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, margin: 0 }}>
                        <input type="radio" name={`status_${s.id}`} value="tidak" defaultChecked={s.jawaban?.status === 'tidak'} /> Berhalangan
                      </label>
                    </div>
                    <select id={`jumlah_${s.id}`} className="form-select" name={`jumlah_${s.id}`} defaultValue={String(s.jawaban?.jumlah ?? Math.min(2, d.tamu?.kuota ?? 1))}>
                      {Array.from({ length: Math.max(1, d.tamu?.kuota ?? 1) }, (_, i) => i + 1).map((n) => (
                        <option key={n} value={n}>{n} orang</option>
                      ))}
                    </select>
                  </div>
                ))}
                {d.batasRsvpTeks ? <p className="sec-desc" style={{ marginTop: 0 }}>Ubah jawaban sampai {d.batasRsvpTeks}.</p> : null}
                <button className="btn-submit" type="submit">Kirim Konfirmasi Tiket</button>
              </form>
            )}

            {d.aksiUcapan && d.tamu && !d.pratinjau ? (
              <form action={d.aksiUcapan.aksi} method="post" style={{ marginTop: 18 }}>
                <input type="hidden" name="token" value={d.aksiUcapan.kunci} />
                {d.slug ? <input type="hidden" name="slug" value={d.slug} /> : null}
                <div className="form-group">
                  <label className="form-label" htmlFor="ucapanTamu">Ucapan &amp; Doa Restu</label>
                  <textarea id="ucapanTamu" className="form-textarea" name="pesan" rows={3} maxLength={500} required placeholder={`Tulis pesan hangat dan doa terbaik untuk ${d.nama1} & ${d.nama2}...`} />
                </div>
                <button className="btn-submit" type="submit" style={{ marginTop: 0 }}>Kirim Ucapan</button>
                <p className="sec-desc" style={{ marginTop: 8 }}>Terkirim sebagai {d.tamu.nama}.</p>
              </form>
            ) : null}

            {d.statusUcapan ? (
              <div className="gift-card" style={{ background: d.statusUcapan === 'ok' ? '#2f7a5e' : '#7c2d41' }} role="status">
                <div className="gift-owner" style={{ margin: 0 }}>{d.statusUcapan === 'ok' ? 'Ucapan terkirim. Terima kasih!' : d.statusUcapan}</div>
              </div>
            ) : null}

            {ucapanChant.length > 0 ? (
              <div className="chant-led" aria-hidden="true" style={{ marginTop: 18 }}>
                <div className="chant-track" style={{ ['--dur' as string]: `${Math.max(24, ucapanChant.join('').length * 0.12)}s` }}>
                  {[...ucapanChant, ...ucapanChant].map((t, i) => <span key={i}>{t}</span>)}
                </div>
              </div>
            ) : null}

            <div className="wishes-list">
              {d.ucapan.map((u) => (
                <div className="wish-item" key={u.id}>
                  <div className="wish-top">
                    <span className="wish-author">{u.nama}</span>
                    <span className="wish-status">{u.waktu}</span>
                  </div>
                  <p className="wish-msg">{u.pesan}</p>
                </div>
              ))}
            </div>

            {d.quotePenutup ? <p className="sec-desc" style={{ textAlign: 'center', fontStyle: 'italic', marginTop: 16 }}>{d.quotePenutup}</p> : null}
            {d.quoteSumber ? <p className="sec-desc" style={{ textAlign: 'center', fontSize: 12 }}>{d.quoteSumber}</p> : null}
          </div>

          <div className="perforation"><div className="perforation-line" /></div>

          <div className="ticket-stub-footer">
            <div className="checkin-stamp">Checked In<small>{d.tamu?.nama ?? ''}</small></div>
            <div className="barcode-bars" aria-hidden="true" />
            <div className="stub-code">VIP-{sesiAwal?.tanggalPendek?.replace(/\./g, '') ?? '000000'}-{d.tamu ? d.tamu.kategori.toUpperCase() : 'ADMIT'}-ONE</div>
          </div>
        </section>
      </main>

      <nav className="bottom-dock" aria-label="Navigasi Undangan">
        {DOCK.map((n) => (
          <a className={`dock-link${aktif === n.id ? ' active' : ''}`} href={`#${n.id}`} key={n.id}>{n.nama}</a>
        ))}
      </nav>

      {lightbox ? (
        <div className="lightbox open" onClick={() => setLightbox(null)}>
          <div className="lightbox-card" onClick={(e) => e.stopPropagation()}>
            <img src={lightbox.src} alt={lightbox.ket || 'Preview Galeri'} />
            <p style={{ margin: '12px 0', fontWeight: 700, fontSize: 14 }}>{lightbox.ket}</p>
            <button className="btn-mini" type="button" onClick={() => setLightbox(null)}>Tutup Pratinjau</button>
          </div>
        </div>
      ) : null}

      <footer style={{ textAlign: 'center', fontSize: 10, color: 'rgba(251,247,239,.55)', padding: '10px 12px 18px' }}>
        Nusainvite · <Link href="/privasi" style={{ color: 'rgba(251,247,239,.75)' }}>Kebijakan privasi</Link>
      </footer>
    </div>
  );
}

