'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AnimatePresence, motion, useMotionValue, useReducedMotion, useSpring, type Variants } from 'motion/react';
import type { Acara, Sesi } from '@/lib/undangan';

type Props = {
  token: string;
  guest: { nama: string; kategori: string; kuota: number; qrToken: string | null };
  acara: Acara;
  sesi: Sesi[];
  rsvp: Record<string, { status: 'hadir' | 'tidak'; jumlah: number }>;
  statusRsvp?: string;
  kadaluarsa: boolean;
  hadir: boolean;
  waktu: Record<string, string>;
  batasTeks: string | null;
  musikUrl: string | null;
  musikLabel: string;
  /* Pratinjau pemilik: data draft, RSVP tidak dikirim, foto lewat /api/foto. */
  pratinjau?: boolean;
  /* Pratinjau klien lewat /p/<token>: foto draft dibuka dengan token ini, tanpa sesi. */
  pratinjauToken?: string;
  /* Rute baru (/{slug}/to/{token}) tidak memakai token untuk menyusun URL: URL aset
     diberikan jadi. Ini menghindari meneruskan token mentah ke komponen template,
     karena kontrak UndanganProps memang tidak membawanya. Bila diisi, `token` diabaikan
     untuk urusan URL. */
  urlFoto?: (slot: string, n?: number) => string;
  urlQr?: string | null;
};

const IkonPesawat = ({ size = 16 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d="M2 16l20-6-4 6 2 4-3-1-3 2-2-4-10-1z" />
  </svg>
);

const IkonKalender = () => (
  <svg className="tb-ikon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} aria-hidden>
    <rect x="3" y="5" width="18" height="16" rx="2" /><path d="M8 3v4M16 3v4M3 11h18" />
  </svg>
);

const IkonJam = () => (
  <svg className="tb-ikon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} aria-hidden>
    <circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" />
  </svg>
);

const IkonPin = () => (
  <svg className="tb-ikon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} aria-hidden>
    <path d="M12 21s-7-6.5-7-12a7 7 0 1 1 14 0c0 5.5-7 12-7 12z" /><circle cx="12" cy="9" r="2.4" />
  </svg>
);

const IkonOrang = ({ rose = false }: { rose?: boolean }) => (
  <svg className={rose ? 'tb-ikon tb-ikon-rose' : 'tb-ikon'} width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} aria-hidden>
    <circle cx="12" cy="8" r="3.4" /><path d="M5 20c0-3.4 3.1-5.6 7-5.6s7 2.2 7 5.6" />
  </svg>
);

const IkonBank = () => (
  <svg className="tb-ikon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} aria-hidden>
    <path d="M3 10l9-6 9 6" /><path d="M5 10v9M9 10v9M15 10v9M19 10v9M3 21h18" />
  </svg>
);

function sisaWaktu(mulai?: string): number {
  if (!mulai) return 0;
  return new Date(mulai).getTime() - Date.now();
}

/* Berkas kalender (.ics) dibuat di peramban — tanpa server, tanpa dependensi. */
function unduhKalender(nama: string, sesi: Sesi[]) {
  const fmt = (d: Date) => d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
  const esc = (t: string) => t.replace(/([,;\\])/g, '\\$1').replace(/\n/g, '\\n');
  const baris = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Nusainvite//ID', 'CALSCALE:GREGORIAN'];
  for (const s of sesi) {
    const awal = new Date(s.mulai);
    if (Number.isNaN(awal.getTime())) continue;
    const akhir = new Date(awal.getTime() + 3 * 3_600_000);
    baris.push(
      'BEGIN:VEVENT',
      `UID:${s.id}@nusainvite`,
      `DTSTAMP:${fmt(new Date())}`,
      `DTSTART:${fmt(awal)}`,
      `DTEND:${fmt(akhir)}`,
      `SUMMARY:${esc(`${s.nama} — ${nama}`)}`,
      `LOCATION:${esc(s.lokasi || '')}`,
      'END:VEVENT',
    );
  }
  baris.push('END:VCALENDAR');
  const url = URL.createObjectURL(new Blob([baris.join('\r\n')], { type: 'text/calendar;charset=utf-8' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = 'undangan.ics';
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/* Confetti ringan: potongan kertas jatuh dari atas, hilang sendiri. */
function Confetti() {
  const warna = ['#004483', '#e0527a', '#f0b429', '#2e9e5b', '#7aa7e0'];
  const potong = Array.from({ length: 36 }, (_, i) => ({
    i,
    x: (i * 97) % 100,
    d: 0.9 + ((i * 37) % 10) / 10,
    tunda: ((i * 13) % 6) / 10,
    putar: ((i * 53) % 720) - 360,
    warna: warna[i % warna.length],
  }));
  return (
    <div className="tb-confetti" aria-hidden>
      {potong.map((p) => (
        <motion.span
          key={p.i}
          style={{ left: `${p.x}%`, background: p.warna }}
          initial={{ y: -20, opacity: 1, rotate: 0 }}
          animate={{ y: '100vh', opacity: [1, 1, 0], rotate: p.putar }}
          transition={{ duration: p.d + 1.2, delay: p.tunda, ease: 'easeIn' }}
        />
      ))}
    </div>
  );
}

/* Hitung mundur: angka bergerak tiap detik — interaksi ringan tanpa menambah dependensi. */
function HitungMundur({ mulai }: { mulai?: string }) {
  const [sisa, setSisa] = useState<number | null>(null);
  useEffect(() => {
    const tik = () => setSisa(sisaWaktu(mulai));
    tik();
    const t = setInterval(tik, 1000);
    return () => clearInterval(t);
  }, [mulai]);

  if (sisa === null || sisa <= 0) return null;
  const bagian: [number, string][] = [
    [Math.floor(sisa / 86_400_000), 'hari'],
    [Math.floor(sisa / 3_600_000) % 24, 'jam'],
    [Math.floor(sisa / 60_000) % 60, 'menit'],
    [Math.floor(sisa / 1000) % 60, 'detik'],
  ];

  return (
    <div className="tb-hitung" role="timer" aria-label="Sisa waktu menuju acara">
      {bagian.map(([n, label]) => (
        <div className="tb-hitung-sel" key={label}>
          <strong>{String(n).padStart(2, '0')}</strong>
          <span>{label}</span>
        </div>
      ))}
    </div>
  );
}

export default function TemaBiru(props: Props) {
  const { token, guest, acara, sesi, rsvp, statusRsvp, kadaluarsa, hadir, waktu, batasTeks, musikUrl, musikLabel, pratinjau = false, pratinjauToken, urlFoto: urlFotoProps, urlQr } = props;
  /* Foto galeri dilayani server (storage privat / proksi), bukan URL asli dari config.
     Rute baru memberi URL jadi (urlFotoProps); rute lama menyusun dari token/pratinjau. */
  const urlFoto = (i: number | 'sampul' | 'm1' | 'm2') => (urlFotoProps
    ? urlFotoProps(typeof i === 'number' ? 'galeri' : i, typeof i === 'number' ? i : undefined)
    : pratinjau
      ? `/api/foto?n=${i}${pratinjauToken ? `&p=${pratinjauToken}` : ''}`
      : `/u/${token}/foto/${i}`);
  const kurangi = useReducedMotion();
  const router = useRouter();
  const trek = useRef<HTMLDivElement>(null);
  const [halamanAktif, setHalamanAktif] = useState(0);
  const [mulai, setMulai] = useState(false);
  const [geser, setGeser] = useState(0);
  const [menarik, setMenarik] = useState(false);
  const totalRef = useRef(1);
  const lebarRef = useRef(1);
  const [lebar, setLebar] = useState(1);
  const mulaiSentuh = useRef<{ x: number; y: number } | null>(null);
  const arah = useRef<'x' | 'y' | null>(null);
  const [kirim, setKirim] = useState(false);
  const [hasilRsvp, setHasilRsvp] = useState<{ ok: boolean; teks: string } | null>(
    statusRsvp ? { ok: statusRsvp === 'ok', teks: statusRsvp === 'ok' ? 'RSVP tersimpan. Terima kasih!' : decodeURIComponent(statusRsvp) } : null,
  );
  const [pesta, setPesta] = useState(0);
  const [tersalin, setTersalin] = useState(false);
  const [foto, setFoto] = useState<number | null>(null);

  /* Tilt tiket mengikuti kursor (hanya mouse; sentuhan dipakai untuk geser). */
  const miringX = useSpring(useMotionValue(0), { stiffness: 150, damping: 18 });
  const miringY = useSpring(useMotionValue(0), { stiffness: 150, damping: 18 });
  const miringTiket = useCallback(
    (e: React.PointerEvent<HTMLElement>) => {
      if (kurangi || e.pointerType !== 'mouse') return;
      const r = e.currentTarget.getBoundingClientRect();
      miringY.set(((e.clientX - r.left) / r.width - 0.5) * 6);
      miringX.set(-((e.clientY - r.top) / r.height - 0.5) * 6);
    },
    [kurangi, miringX, miringY],
  );
  const lepasMiring = useCallback(() => {
    miringX.set(0);
    miringY.set(0);
  }, [miringX, miringY]);

  /* Lightbox: Esc menutup, panah kiri/kanan berpindah foto. */
  const jumlahFoto = acara.galeri.length;
  useEffect(() => {
    if (foto === null) return;
    const tombol = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setFoto(null);
      if (e.key === 'ArrowRight') setFoto((i) => (i === null ? i : (i + 1) % jumlahFoto));
      if (e.key === 'ArrowLeft') setFoto((i) => (i === null ? i : (i - 1 + jumlahFoto) % jumlahFoto));
    };
    window.addEventListener('keydown', tombol);
    return () => window.removeEventListener('keydown', tombol);
  }, [foto, jumlahFoto]);

  const kirimRsvp = useCallback(
    async (e: React.FormEvent<HTMLFormElement>) => {
      e.preventDefault();
      if (kirim) return;
      if (pratinjau) {
        setHasilRsvp({ ok: true, teks: 'Pratinjau: konfirmasi tidak dikirim.' });
        return;
      }
      setKirim(true);
      try {
        const r = await fetch('/api/rsvp', { method: 'POST', body: new FormData(e.currentTarget), headers: { 'x-rsvp-json': '1' } });
        const j = (await r.json().catch(() => ({}))) as { ok?: boolean; galat?: string };
        if (j.ok) {
          setHasilRsvp({ ok: true, teks: 'RSVP tersimpan. Terima kasih!' });
          setPesta((n) => n + 1);
          router.refresh();
        } else {
          setHasilRsvp({ ok: false, teks: j.galat || 'Gagal menyimpan. Coba lagi.' });
        }
      } catch {
        setHasilRsvp({ ok: false, teks: 'Koneksi bermasalah. Coba lagi.' });
      } finally {
        setKirim(false);
      }
    },
    [kirim, router, pratinjau],
  );

  const salinRekening = useCallback(async (teks: string) => {
    try {
      await navigator.clipboard.writeText(teks);
      setTersalin(true);
      setTimeout(() => setTersalin(false), 2000);
    } catch {
      setHasilRsvp({ ok: false, teks: 'Tidak bisa menyalin otomatis — tekan lama nomornya.' });
    }
  }, []);

  /* Satu ketukan: masuk ke undangan. Tidak ada kunci orientasi — portrait dan
     landscape sama-sama nyaman, jadi tamu tidak terjebak miring. */
  /* Musik: hanya bisa mulai dari sentuhan pengguna (aturan autoplay), jadi dipicu dari tombol Buka. */
  const audioRef = useRef<HTMLAudioElement>(null);
  const [musikJalan, setMusikJalan] = useState(false);
  const mulaiMusik = useCallback(() => {
    audioRef.current?.play().catch(() => setMusikJalan(false));
  }, []);
  const ketukMusik = useCallback(() => {
    const a = audioRef.current;
    if (!a) return;
    if (a.paused) a.play().catch(() => setMusikJalan(false));
    else a.pause();
  }, []);

  const bukaUndangan = useCallback(() => {
    setMulai(true);
    mulaiMusik();
  }, [mulaiMusik]);

  /* Mode mendatar: minta layar penuh lalu kunci orientasi. Keduanya hanya boleh
     dipicu sentuhan pengguna, dan tidak semua peramban mendukung (iOS Safari
     menolak kunci orientasi). Kalau ditolak, undangan tetap jalan tegak. */
  const [mendatar, setMendatar] = useState(false);
  const [potret, setPotret] = useState(true);
  const [pesanMode, setPesanMode] = useState('');

  /* Toast mode hilang sendiri supaya tidak menutupi undangan. */
  useEffect(() => {
    if (!pesanMode) return;
    const t = setTimeout(() => setPesanMode(''), 7000);
    return () => clearTimeout(t);
  }, [pesanMode]);

  /* Orientasi dipantau supaya pintu masuk tahu kapan tombol "Buka" boleh muncul. */
  useEffect(() => {
    const sinkron = () => setPotret(window.innerHeight >= window.innerWidth);
    sinkron();
    window.addEventListener('resize', sinkron);
    window.addEventListener('orientationchange', sinkron);
    return () => {
      window.removeEventListener('resize', sinkron);
      window.removeEventListener('orientationchange', sinkron);
    };
  }, []);

  const masukMendatar = useCallback(async () => {
    setMulai(true);
    mulaiMusik();
    try {
      const el = document.documentElement as HTMLElement & { requestFullscreen?: () => Promise<void> };
      if (!document.fullscreenElement && el.requestFullscreen) {
        await el.requestFullscreen();
      }
      const o = window.screen?.orientation as (ScreenOrientation & { lock?: (n: string) => Promise<void> }) | undefined;
      if (!o?.lock) throw new Error('kunci orientasi tidak tersedia');
      await o.lock('landscape');
      setMendatar(true);
      setPesanMode('');
    } catch {
      setMendatar(false);
      const sudahMendatar = window.innerWidth > window.innerHeight;
      setPesanMode(
        sudahMendatar
          ? 'Peramban ini tidak mengizinkan layar penuh otomatis. Undangan tetap jalan — putar HP kembali kapan saja.'
          : 'Peramban ini belum mengizinkan kunci mendatar. Putar HP-mu manual — tampilannya sudah menyesuaikan.',
      );
    }
  }, [mulaiMusik]);

  const keluarMendatar = useCallback(async () => {
    try {
      const o = window.screen?.orientation as (ScreenOrientation & { unlock?: () => void }) | undefined;
      o?.unlock?.();
      if (document.fullscreenElement) await document.exitFullscreen();
    } catch {
      /* diabaikan: keluar layar penuh tidak selalu diizinkan */
    }
    setMendatar(false);
  }, []);

  useEffect(() => {
    const sinkron = () => setMendatar(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', sinkron);
    return () => document.removeEventListener('fullscreenchange', sinkron);
  }, []);

  const muncul: Variants = kurangi
    ? { tampil: { opacity: 1, y: 0 } }
    : {
        sembunyi: { opacity: 0.3, y: 14 },
        tampil: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.2, 0, 0, 1] } },
      };

  const wadah: Variants = kurangi
    ? {}
    : { tampil: { transition: { staggerChildren: 0.07, delayChildren: 0.04 } } };

  const nama = [acara.nama1, acara.nama2].filter(Boolean).join(' & ') || 'Undangan Pernikahan';
  const sesi1 = sesi[0];
  const sesi2 = sesi[1];

  const kodeSesi = (nama?: string) => {
    const n = (nama || '').toLowerCase();
    if (n.includes('akad')) return 'AKD';
    if (n.includes('resepsi')) return 'RSP';
    return (nama || '—').replace(/[^A-Za-z]/g, '').slice(0, 3).toUpperCase() || '—';
  };

  const keHalaman = useCallback((i: number) => {
    const target = Math.max(0, Math.min(i, totalRef.current - 1));
    setHalamanAktif(target);
    setGeser(0);
  }, []);

  /* Ukur lebar halaman; dipakai untuk ambang geser dan bar progres. */
  useEffect(() => {
    const el = trek.current;
    if (!el) return;
    const ukur = () => {
      lebarRef.current = el.clientWidth || 1;
      setLebar(el.clientWidth || 1);
    };
    ukur();
    const ro = new ResizeObserver(ukur);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  /* Halaman undangan tidak boleh membuat dokumen ikut tergulir. */
  useEffect(() => {
    const asal = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = asal;
    };
  }, []);

  /* Geser dengan jari: kunci arah dulu supaya gulir tegak di dalam halaman tetap enak. */
  const mulaiGeser = useCallback((e: React.PointerEvent) => {
    if (kurangi) return;
    /* Sentuhan di tombol, tautan, atau isian form tidak boleh jadi geseran. */
    if ((e.target as HTMLElement).closest('button, a, input, select, textarea, label')) return;
    mulaiSentuh.current = { x: e.clientX, y: e.clientY };
    arah.current = null;
  }, [kurangi]);

  const gerakGeser = useCallback(
    (e: React.PointerEvent) => {
      const m = mulaiSentuh.current;
      if (!m) return;
      const dx = e.clientX - m.x;
      const dy = e.clientY - m.y;
      if (!arah.current && (Math.abs(dx) > 8 || Math.abs(dy) > 8)) {
        arah.current = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y';
        /* Tangkap pointer hanya setelah pasti geser mendatar, supaya klik tetap sampai ke tombol. */
        if (arah.current === 'x') {
          setMenarik(true);
          (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
        }
      }
      if (arah.current !== 'x') return;
      const total = totalRef.current;
      const diAwal = halamanAktif === 0 && dx > 0;
      const diAkhir = halamanAktif === total - 1 && dx < 0;
      setGeser(diAwal || diAkhir ? dx * 0.28 : dx);
    },
    [halamanAktif],
  );

  const lepasGeser = useCallback(
    (e: React.PointerEvent) => {
      const m = mulaiSentuh.current;
      const dx = m ? e.clientX - m.x : 0;
      const w = lebarRef.current || 1;
      const horizontal = arah.current === 'x';
      mulaiSentuh.current = null;
      arah.current = null;
      setMenarik(false);
      setGeser(0);
      if (!horizontal) return;
      let target = halamanAktif;
      if (dx < -w * 0.18) target += 1;
      else if (dx > w * 0.18) target -= 1;
      keHalaman(target);
    },
    [halamanAktif, keHalaman],
  );

  useEffect(() => {
    const el = trek.current;
    if (!el) return;
    const tombol = (e: KeyboardEvent) => {
      if (document.querySelector('.tb-lightbox')) return; // panah dipakai lightbox
      if (e.key === 'ArrowRight') setHalamanAktif((i) => Math.min(i + 1, totalRef.current - 1));
      if (e.key === 'ArrowLeft') setHalamanAktif((i) => Math.max(i - 1, 0));
    };
    el.addEventListener('keydown', tombol);
    return () => el.removeEventListener('keydown', tombol);
  }, []);

  const adaProfil = Boolean(acara.quoteTeks || acara.mempelai1.nama || acara.mempelai2.nama);
  const adaKisah = acara.kisah.length > 0 || acara.galeri.length > 0;
  const adaAmplop = Boolean(acara.rekening || acara.kadoAlamat);

  /* Urutan halaman: tiket, [profil], [kisah], lokasi, [amplop], rsvp.
     Dihitung di depan supaya tombol di halaman tiket tahu ke mana harus melompat. */
  const total = 1 + (adaProfil ? 1 : 0) + (adaKisah ? 1 : 0) + 1 + (adaAmplop ? 1 : 0) + 1;
  const indeksRsvp = total - 1;

  const halaman: { kunci: string; judul: string; isi: React.ReactNode }[] = [];
  /* Animasi masuk diputar ulang tiap halaman jadi aktif (dan baru setelah undangan dibuka),
     bukan sekali saat dimuat — kalau tidak, halaman 2+ selesai beranimasi di luar layar. */
  const aktifSaatIni = () => ({
    initial: 'sembunyi' as const,
    animate: mulai && halaman.length === halamanAktif ? ('tampil' as const) : ('sembunyi' as const),
  });

  halaman.push({
    kunci: 'tiket',
    judul: 'Boarding pass',
    isi: (
      <motion.div
        className="tb-ticket"
        variants={wadah}
        {...aktifSaatIni()}
        onPointerMove={miringTiket}
        onPointerLeave={lepasMiring}
        style={{ rotateX: miringX, rotateY: miringY, transformPerspective: 900 }}
      >
        <div className="tb-main">
          <div className="tb-band">
            <span className="tb-band-title">
              <IkonPesawat /> Wedding Boarding Pass
            </span>
            <span className="tb-band-meta">DIGITAL INVITATION</span>
          </div>

          <div className="tb-body">
            <motion.div className="tb-kepada" variants={muncul}>
              <div>
                <div className="tb-kepada-label">Kepada Yth.</div>
                <div className="tb-kepada-nama">{guest.nama}</div>
              </div>
              <span className="tb-badge">{guest.kuota} orang</span>
            </motion.div>

            <motion.div variants={muncul}>
              <div className="tb-eyebrow">{acara.tagline || 'The Wedding of'}</div>
              <h1 className="tb-display tb-couple">
                {nama}
                <span style={{ color: 'var(--tb-rose)', fontSize: '0.5em', marginLeft: 6 }}>♥</span>
              </h1>
            </motion.div>

            <motion.div variants={muncul}>
              <HitungMundur mulai={sesi1?.mulai} />
            </motion.div>

            <motion.div className="tb-route" variants={muncul}>
              <div>
                <div className="tb-route-kode">{kodeSesi(sesi1?.nama)}</div>
                <div className="tb-route-kota">{sesi1?.nama || 'Akad'}</div>
                <div className="tb-route-ket">(Pemberangkatan)</div>
              </div>
              <div className="tb-route-garis" aria-hidden>
                <motion.span
                  className="tb-route-dash"
                  initial={kurangi ? undefined : { scaleX: 0 }}
                  animate={kurangi ? undefined : { scaleX: 1 }}
                  transition={{ duration: 1.1, delay: 0.5, ease: [0.2, 0, 0, 1] }}
                  style={{ transformOrigin: 'left center' }}
                />
                <motion.span
                  animate={kurangi ? undefined : { y: [0, -3, 0] }}
                  transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
                  style={{ display: 'inline-flex', color: 'var(--tb-primary-container)' }}
                >
                  <IkonPesawat size={15} />
                </motion.span>
                <motion.span
                  className="tb-route-dash"
                  initial={kurangi ? undefined : { scaleX: 0 }}
                  animate={kurangi ? undefined : { scaleX: 1 }}
                  transition={{ duration: 1.1, delay: 0.5, ease: [0.2, 0, 0, 1] }}
                  style={{ transformOrigin: 'right center' }}
                />
              </div>
              <div style={{ textAlign: 'right' }}>
                <div className="tb-route-kode">{kodeSesi(sesi2?.nama)}</div>
                <div className="tb-route-kota">{sesi2?.nama || 'Resepsi'}</div>
                <div className="tb-route-ket">(Tujuan: Menikah)</div>
              </div>
            </motion.div>

            <motion.div className="tb-info" variants={muncul}>
              <div className="tb-info-baris">
                <IkonKalender />
                <div>
                  <div className="tb-info-label">Hari, Tanggal</div>
                  <div className="tb-info-nilai">{sesi1 ? waktu[sesi1.id] : 'Menyusul'}</div>
                </div>
              </div>
              {sesi2 && (
                <div className="tb-info-baris">
                  <IkonJam />
                  <div>
                    <div className="tb-info-label">Waktu {sesi2.nama}</div>
                    <div className="tb-info-nilai">{waktu[sesi2.id]}</div>
                  </div>
                </div>
              )}
              <div className="tb-info-baris">
                <IkonPin />
                <div>
                  <div className="tb-info-label">Gate (Lokasi Acara)</div>
                  <div className="tb-info-nilai">{sesi1?.lokasi || sesi2?.lokasi || 'Lokasi menyusul'}</div>
                  <div className="tb-info-sub">Kuala Tungkal, Tanjab Barat</div>
                </div>
              </div>
            </motion.div>
          </div>

          <motion.div className="tb-strip" variants={muncul}>
            <div>
              <div className="tb-strip-label">Seat</div>
              <div className="tb-strip-nilai">{guest.kategori || 'VIP'}</div>
            </div>
            <div>
              <div className="tb-strip-label">Class</div>
              <div className="tb-strip-nilai">Family &amp; Friends</div>
            </div>
            <div>
              <div className="tb-strip-label">Baggage</div>
              <div className="tb-strip-nilai">Doa &amp; Restu</div>
            </div>
            <div>
              <div className="tb-strip-label">In-flight</div>
              <div className="tb-strip-nilai">Jamuan Makan</div>
            </div>
          </motion.div>
        </div>

        <motion.aside className="tb-stub" variants={muncul}>
          <span className="tb-stub-celah tb-stub-celah-atas" aria-hidden />
          <span className="tb-stub-celah tb-stub-celah-bawah" aria-hidden />
          <div className="tb-band" style={{ padding: '9px 12px' }}>
            <span className="tb-band-title" style={{ fontSize: 10 }}>
              <IkonPesawat size={13} /> Invitation Pass
            </span>
          </div>
          <div className="tb-stub-isi">
            <div className="tb-qr">
              {hadir && guest.qrToken ? (
                <img src={urlQr ?? `/u/${token}/qr`} alt={`QR boarding pass ${guest.nama}`} width={148} height={148} />
              ) : (
                <svg width="148" height="148" viewBox="0 0 36 36" fill="currentColor" aria-label="QR muncul setelah konfirmasi hadir" style={{ color: 'var(--tb-muted)' }}>
                  <rect x="2" y="2" width="10" height="10" rx="1" fill="none" stroke="currentColor" strokeWidth="2.2" />
                  <rect x="5" y="5" width="4" height="4" />
                  <rect x="24" y="2" width="10" height="10" rx="1" fill="none" stroke="currentColor" strokeWidth="2.2" />
                  <rect x="27" y="5" width="4" height="4" />
                  <rect x="2" y="24" width="10" height="10" rx="1" fill="none" stroke="currentColor" strokeWidth="2.2" />
                  <rect x="5" y="27" width="4" height="4" />
                  <rect x="15" y="4" width="3" height="3" /><rect x="20" y="8" width="3" height="3" />
                  <rect x="16" y="16" width="4" height="4" style={{ fill: 'var(--tb-primary)' }} />
                  <rect x="24" y="15" width="3" height="3" /><rect x="28" y="23" width="4" height="4" />
                  <rect x="16" y="28" width="4" height="4" />
                </svg>
              )}
              {hadir && guest.qrToken && !kurangi && (
                <motion.span
                  className="tb-qr-cincin"
                  animate={{ opacity: [0.15, 0.55, 0.15], scale: [1, 1.02, 1] }}
                  transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut' }}
                  aria-hidden
                />
              )}
            </div>
            <span className="tb-badge" style={{ background: 'var(--tb-secondary-container)', color: 'var(--tb-primary)' }}>
              {hadir ? 'Scan saat masuk' : 'Scan RSVP'}
            </span>
            <span className="tb-serial">{hadir ? `PASS ${guest.nama.slice(0, 3).toUpperCase()}-${guest.kuota}` : 'Belum konfirmasi'}</span>
            <motion.button
              type="button"
              onClick={() => keHalaman(indeksRsvp)}
              className="tb-tombol tb-tombol-isi tb-tombol-blok"
              whileHover={kurangi ? undefined : { y: -1 }}
              whileTap={kurangi ? undefined : { scale: 0.97 }}
              style={{ marginTop: 4 }}
            >
              {hadir ? 'Ubah konfirmasi' : 'Konfirmasi kehadiran'}
            </motion.button>
          </div>
        </motion.aside>
      </motion.div>
    ),
  });

  if (adaProfil) {
    halaman.push({
      kunci: 'profil',
      judul: 'Itinerary & profil',
      isi: (
        <motion.div className="tb-seksi" variants={muncul} {...aktifSaatIni()}>
          <div className="tb-band">
            <span className="tb-band-title"><IkonKalender /> Itinerary &amp; Profil</span>
            <span className="tb-band-meta">KTL ✈ MRT</span>
          </div>
          <div className="tb-seksi-isi">
            {acara.quoteTeks && (
              <div className="tb-kutip">
                <span style={{ color: 'var(--tb-primary)', fontSize: 22, lineHeight: 1 }} aria-hidden>“</span>
                <div>
                  <p className="tb-kutip-teks">{acara.quoteTeks}</p>
                  {acara.quoteSumber && <span className="tb-kutip-sumber">— {acara.quoteSumber}</span>}
                </div>
              </div>
            )}

            <div className="tb-dua">
              <div className="tb-kartu">
                {acara.fotoMempelai1 ? <img className="tb-profil-foto" src={urlFoto('m1')} alt={`Foto ${acara.mempelai1.nama || acara.nama1}`} loading="lazy" /> : <IkonOrang />}
                <div>
                  <div className="tb-info-label">Mempelai Pria</div>
                  <div className="tb-info-nilai">{acara.mempelai1.nama || acara.nama1}</div>
                  {acara.mempelai1.ortu && <div className="tb-info-sub">{acara.mempelai1.ortu}</div>}
                  {acara.mempelai1.ig && <div className="tb-info-sub">{acara.mempelai1.ig}</div>}
                </div>
              </div>
              <div className="tb-kartu">
                {acara.fotoMempelai2 ? <img className="tb-profil-foto" src={urlFoto('m2')} alt={`Foto ${acara.mempelai2.nama || acara.nama2}`} loading="lazy" /> : <IkonOrang rose />}
                <div>
                  <div className="tb-info-label">Mempelai Wanita</div>
                  <div className="tb-info-nilai">{acara.mempelai2.nama || acara.nama2}</div>
                  {acara.mempelai2.ortu && <div className="tb-info-sub">{acara.mempelai2.ortu}</div>}
                  {acara.mempelai2.ig && <div className="tb-info-sub">{acara.mempelai2.ig}</div>}
                </div>
              </div>
            </div>

            <div className="tb-dua">
              {sesi.map((s) => (
                <div className="tb-kartu" key={s.id}>
                  <IkonJam />
                  <div>
                    <div className="tb-info-label">{s.nama}</div>
                    <div className="tb-info-nilai">{waktu[s.id]}</div>
                    {s.lokasi && <div className="tb-info-sub">{s.lokasi}</div>}
                  </div>
                </div>
              ))}
            </div>

            {acara.dresscode && (
              <p className="tb-teks">
                Dress code: <strong style={{ color: 'var(--tb-ink)' }}>{acara.dresscode}</strong>
              </p>
            )}

            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {acara.mapsUrl && (
                <a className="tb-tombol" href={acara.mapsUrl} target="_blank" rel="noopener noreferrer">
                  <IkonPin /> Buka Google Maps
                </a>
              )}
              <button type="button" className="tb-tombol" onClick={() => unduhKalender(nama, sesi)}>
                <IkonKalender /> Simpan ke kalender
              </button>
            </div>
          </div>
        </motion.div>
      ),
    });
  }

  if (adaKisah) {
    halaman.push({
      kunci: 'kisah',
      judul: 'Kisah & galeri',
      isi: (
        <motion.div className="tb-seksi" variants={muncul} {...aktifSaatIni()}>
          <div className="tb-band">
            <span className="tb-band-title">Flight Log · Kisah Cinta &amp; Galeri</span>
            <span className="tb-band-meta">
              {acara.kisah[0]?.tahun || ''}
              {acara.kisah.length > 1 ? ` ✈ ${acara.kisah[acara.kisah.length - 1].tahun}` : ''}
            </span>
          </div>
          <div className="tb-seksi-isi">
            {acara.kisah.length > 0 && (
              <ol className="tb-timeline">
                {acara.kisah.map((k, i) => (
                  <li key={`${k.tahun}-${i}`} className="tb-timeline-item">
                    <span className="tb-timeline-titik" aria-hidden />
                    <div className="tb-timeline-isi">
                      <div className="tb-timeline-tahun">{k.tahun}</div>
                      <div className="tb-info-nilai">{k.judul}</div>
                      {k.teks && <p className="tb-teks" style={{ fontSize: 11.5, marginTop: 2 }}>{k.teks}</p>}
                    </div>
                  </li>
                ))}
              </ol>
            )}

            {acara.galeri.length > 0 && (
              <div className="tb-galeri">
                {acara.galeri.map((src, i) => (
                  <figure key={`${src}-${i}`}>
                    <button type="button" className="tb-foto" onClick={() => setFoto(i)} aria-label={`Perbesar: ${acara.galeriKeterangan[i] || `Momen ${i + 1}`}`}>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={urlFoto(i)}
                        alt={acara.galeriKeterangan[i] || `Momen ${i + 1}`}
                        loading="lazy"
                        decoding="async"
                      />
                    </button>
                    <figcaption>{acara.galeriKeterangan[i] || `Momen ${i + 1}`}</figcaption>
                  </figure>
                ))}
              </div>
            )}

            {acara.quotePenutup && (
              <p className="tb-display" style={{ fontStyle: 'italic', fontSize: 17, color: 'var(--tb-primary)', margin: 0, textAlign: 'center' }}>
                “{acara.quotePenutup}”
              </p>
            )}
          </div>
        </motion.div>
      ),
    });
  }

  halaman.push({
    kunci: 'lokasi',
    judul: 'Lokasi & protokol',
    isi: (
      <motion.div className="tb-seksi" variants={muncul} {...aktifSaatIni()}>
        <div className="tb-band">
          <span className="tb-band-title">Panduan Lokasi &amp; Protokol</span>
          <span className="tb-band-meta">GATE KTL</span>
        </div>
        <div className="tb-seksi-isi">
          <div className="tb-kartu" style={{ flexDirection: 'column', gap: 6 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
              <span className="tb-info-label">Lokasi Acara &amp; Akses Gate</span>
              <IkonPin />
            </div>
            {sesi.map((s) => (
              <p key={s.id} className="tb-teks" style={{ fontSize: 12 }}>
                <strong style={{ color: 'var(--tb-ink)' }}>{s.nama}:</strong> {s.lokasi || 'menyusul'}
              </p>
            ))}
            {acara.mapsUrl && (
              <a className="tb-tombol tb-tombol-isi" href={acara.mapsUrl} target="_blank" rel="noopener noreferrer" style={{ alignSelf: 'flex-start', marginTop: 4 }}>
                <IkonPin /> Buka Rute Google Maps
              </a>
            )}
          </div>

          {acara.protokol && (
            <div className="tb-kartu">
              <IkonOrang />
              <div>
                <div className="tb-info-label">Catatan &amp; Protokol Tamu</div>
                <p className="tb-teks" style={{ fontSize: 12 }}>{acara.protokol}</p>
              </div>
            </div>
          )}

          {acara.turut.length > 0 && (
            <div className="tb-kartu" style={{ flexDirection: 'column', gap: 6 }}>
              <div className="tb-info-label">Turut Mengundang</div>
              <ul className="tb-turut">
                {acara.turut.map((t, i) => <li key={i}>{t}</li>)}
              </ul>
            </div>
          )}

          {acara.liveUrl && (
            <div className="tb-kartu tb-media">
              <div>
                <div className="tb-info-label">Live Flight</div>
                <div className="tb-info-nilai">Siaran langsung akad</div>
                <p className="tb-teks" style={{ fontSize: 11.5 }}>Bagi yang berhalangan hadir, silakan bergabung lewat YouTube.</p>
              </div>
              <a className="tb-tombol tb-tombol-isi" href={acara.liveUrl} target="_blank" rel="noopener noreferrer">
                Tonton Live
              </a>
            </div>
          )}

          {acara.parkir && <p className="tb-teks" style={{ fontSize: 11.5 }}>{acara.parkir}</p>}
        </div>
      </motion.div>
    ),
  });

  if (adaAmplop) {
    halaman.push({
      kunci: 'amplop',
      judul: 'Amplop digital',
      isi: (
        <motion.div className="tb-seksi" variants={muncul} {...aktifSaatIni()}>
          <div className="tb-band">
            <span className="tb-band-title"><IkonBank /> Amplop Digital</span>
            <span className="tb-band-meta">TANDA KASIH</span>
          </div>
          <div className="tb-seksi-isi">
            {acara.rekening && (acara.rekening.bank || acara.rekening.nomor) && (
              <div className="tb-rekening">
                <div className="tb-info-label">Transfer Bank</div>
                <div className="tb-info-nilai">{acara.rekening.bank}</div>
                <div className="tb-rekening-nomor">{acara.rekening.nomor}</div>
                <button type="button" className="tb-tombol tb-salin" onClick={() => salinRekening(acara.rekening!.nomor)}>
                  {tersalin ? '✓ Tersalin' : 'Salin nomor'}
                </button>
                {acara.rekening.atasNama && <div className="tb-info-sub">a.n. {acara.rekening.atasNama}</div>}
              </div>
            )}
            {acara.kadoAlamat && (
              <div className="tb-kartu">
                <IkonPin />
                <div>
                  <div className="tb-info-label">Kirim Kado Fisik</div>
                  <div className="tb-info-sub">{acara.kadoAlamat}</div>
                </div>
              </div>
            )}
            <p className="tb-teks">Kehadiran dan doa restu Anda adalah hadiah terindah bagi kami.</p>
          </div>
        </motion.div>
      ),
    });
  }

  halaman.push({
    kunci: 'rsvp',
    judul: 'Konfirmasi RSVP',
    isi: (
      <motion.div className="tb-seksi" variants={muncul} {...aktifSaatIni()}>
        <div className="tb-band">
          <span className="tb-band-title">Check-in &amp; Konfirmasi RSVP</span>
          <span className="tb-badge" style={{ background: 'var(--tb-primary)', color: '#fff' }}>{guest.kategori || 'VIP'}</span>
        </div>
        <div className="tb-seksi-isi">
          {hasilRsvp && (
            <motion.div
              className={hasilRsvp.ok ? 'tb-pesan-ok' : 'tb-pesan-err'}
              role="status"
              initial={kurangi ? undefined : { opacity: 0, scale: 0.96 }}
              animate={kurangi ? undefined : { opacity: 1, scale: 1 }}
            >
              {hasilRsvp.ok ? '✓ ' : ''}{hasilRsvp.teks}
            </motion.div>
          )}

          {!kadaluarsa ? (
            <form action="/api/rsvp" method="post" onSubmit={kirimRsvp}>
              <input type="hidden" name="token" value={token} />
              {sesi.map((s) => {
                const r = rsvp[s.id];
                return (
                  <fieldset key={s.id} className="tb-fieldset">
                    <legend>{s.nama} · {waktu[s.id]}</legend>
                    <input type="hidden" name={`session_${s.id}`} value={s.id} />
                    <label className="tb-radio">
                      <input type="radio" name={`status_${s.id}`} value="hadir" defaultChecked={r?.status === 'hadir'} /> Hadir
                    </label>
                    <label className="tb-radio">
                      <input type="radio" name={`status_${s.id}`} value="tidak" defaultChecked={r?.status === 'tidak'} /> Berhalangan
                    </label>
                    <label className="tb-radio" style={{ justifyContent: 'space-between' }}>
                      <span>Jumlah orang</span>
                      <select className="tb-select" name={`jumlah_${s.id}`} defaultValue={String(r?.jumlah ?? Math.min(2, guest.kuota))}>
                        {Array.from({ length: guest.kuota }, (_, i) => i + 1).map((n) => (
                          <option key={n} value={n}>{n}</option>
                        ))}
                      </select>
                    </label>
                  </fieldset>
                );
              })}
              <motion.button
                type="submit"
                disabled={kirim}
                className="tb-tombol tb-tombol-isi tb-tombol-blok"
                style={{ padding: '13px 16px', fontSize: 13 }}
                whileTap={kurangi ? undefined : { scale: 0.97 }}
              >
                {kirim ? 'Mengirim…' : 'Kirim konfirmasi'}
              </motion.button>
              {batasTeks && <p className="tb-teks" style={{ marginTop: 8 }}>Bisa diubah sampai {batasTeks}.</p>}
            </form>
          ) : (
            <div className="tb-pesan-err" style={{ background: '#fcecc8', borderColor: '#f0dca6', color: '#8a6109' }}>
              Batas ubah RSVP sudah lewat. Hubungi panitia untuk perubahan.
            </div>
          )}

          {hadir && guest.qrToken && (
            <div style={{ display: 'flex', gap: 12, alignItems: 'center', background: 'var(--tb-low)', border: '1px solid var(--tb-secondary-container)', borderRadius: 14, padding: 12 }}>
              <div className="tb-qr" style={{ padding: 6 }}>
                <img src={urlQr ?? `/u/${token}/qr`} alt={`QR boarding pass ${guest.nama}`} width={96} height={96} style={{ width: 96, height: 96 }} />
              </div>
              <div>
                <div className="tb-info-label">Boarding pass</div>
                <div className="tb-info-nilai">Tunjukkan QR ini di meja registrasi.</div>
                <div className="tb-info-sub">Satu tamu hanya bisa check-in sekali per sesi.</div>
              </div>
            </div>
          )}

          <p className="tb-teks" style={{ fontSize: 11 }}>
            Data kamu dipakai hanya untuk undangan dan check-in, dan bisa diminta dihapus ke panitia.
          </p>

          <footer className="tb-kaki">
            Nusainvite · <Link href="/privasi">Kebijakan privasi</Link>
          </footer>
        </div>
      </motion.div>
    ),
  });

  const totalHalaman = halaman.length;
  /* Ref hanya dibaca dari event handler, jadi disinkronkan di efek, bukan saat render. */
  useEffect(() => {
    totalRef.current = totalHalaman;
  }, [totalHalaman]);

  return (
    <main className={`tb${mulai ? ' tb-mulai' : ''}`}>
      {/* Pintu masuk bertahap: putar HP → tombol Buka → layar penuh mendatar. */}
      {!mulai && (
        <div className="tb-buka">
          {acara.fotoSampul && <img className="tb-buka-foto" src={urlFoto('sampul')} alt="" />}
          <span className="tb-buka-eyebrow">Undangan pernikahan</span>
          <h1 className="tb-display tb-buka-nama">{nama}</h1>
          <div className="tb-buka-tamu">
            <span className="tb-kepada-label">Kepada</span>
            <strong>{guest.nama}</strong>
          </div>

          {potret ? (
            <div className="tb-putar">
              <svg className="tb-putar-ikon" width="54" height="54" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                <rect x="7" y="2.5" width="10" height="19" rx="2.5" />
                <path d="M10.5 5.2h3" />
              </svg>
              <p className="tb-putar-judul">Putar HP-mu mendatar</p>
              <p className="tb-buka-catatan">Undangan ini dibaca seperti boarding pass: mendatar, lalu layar penuh.</p>
              <button type="button" className="tb-putar-lewati" onClick={bukaUndangan}>
                Lanjut tegak saja
              </button>
            </div>
          ) : (
            <div className="tb-buka-aksi">
              <button type="button" className="tb-tombol tb-tombol-isi tb-buka-tombol" onClick={masukMendatar}>
                <IkonPesawat size={14} /> Buka undangan
              </button>
              <p className="tb-buka-catatan">Layar akan penuh otomatis. Tombol keluar ada di pojok kanan atas.</p>
            </div>
          )}

          {pesanMode && <p className="tb-buka-catatan">{pesanMode}</p>}
        </div>
      )}

      {mulai && (
        <button
          type="button"
          className={`tb-keluar${mendatar ? ' tb-keluar-aktif' : ''}`}
          onClick={mendatar ? keluarMendatar : masukMendatar}
          aria-label={mendatar ? 'Keluar dari layar penuh' : 'Buka layar penuh'}
        >
          {mendatar ? '✕ Keluar' : '⤢ Layar penuh'}
        </button>
      )}

      {musikUrl && (
        <>
          <audio
            ref={audioRef}
            src={musikUrl}
            loop
            preload="none"
            onPlay={() => setMusikJalan(true)}
            onPause={() => setMusikJalan(false)}
          />
          {mulai && (
            <button
              type="button"
              className={`tb-musik${musikJalan ? ' tb-musik-aktif' : ''}`}
              onClick={ketukMusik}
              aria-pressed={musikJalan}
              aria-label={musikJalan ? 'Jeda musik latar' : 'Putar musik latar'}
              title={musikLabel || undefined}
            >
              {musikJalan ? '♪ Jeda' : '♪ Putar'}
            </button>
          )}
        </>
      )}

      {mulai && pesanMode && (
        <p className="tb-toast" role="status">
          {pesanMode}
        </p>
      )}

      <div
        className="tb-orb tb-orb-a"
        style={{ transform: `translate3d(${geser * -0.08}px, 0, 0)` }}
        aria-hidden
      />
      <div
        className="tb-orb tb-orb-b"
        style={{ transform: `translate3d(${geser * 0.12}px, 0, 0)` }}
        aria-hidden
      />
      {pesta > 0 && !kurangi && <Confetti key={pesta} />}
      <AnimatePresence>
        {foto !== null && acara.galeri[foto] && (
          <motion.div
            className="tb-lightbox"
            role="dialog"
            aria-modal="true"
            aria-label="Galeri foto"
            initial={kurangi ? undefined : { opacity: 0 }}
            animate={kurangi ? undefined : { opacity: 1 }}
            exit={kurangi ? undefined : { opacity: 0 }}
            onClick={() => setFoto(null)}
          >
            <button type="button" className="tb-lightbox-tutup" onClick={() => setFoto(null)} aria-label="Tutup">✕</button>
            {jumlahFoto > 1 && (
              <button
                type="button"
                className="tb-lightbox-panah tb-lightbox-kiri"
                onClick={(e) => { e.stopPropagation(); setFoto((foto - 1 + jumlahFoto) % jumlahFoto); }}
                aria-label="Foto sebelumnya"
              >‹</button>
            )}
            <motion.figure
              key={foto}
              className="tb-lightbox-foto"
              initial={kurangi ? undefined : { opacity: 0, scale: 0.94 }}
              animate={kurangi ? undefined : { opacity: 1, scale: 1 }}
              onClick={(e) => e.stopPropagation()}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={urlFoto(foto)} alt={acara.galeriKeterangan[foto] || `Momen ${foto + 1}`} />
              <figcaption>{acara.galeriKeterangan[foto] || `Momen ${foto + 1}`} · {foto + 1}/{jumlahFoto}</figcaption>
            </motion.figure>
            {jumlahFoto > 1 && (
              <button
                type="button"
                className="tb-lightbox-panah tb-lightbox-kanan"
                onClick={(e) => { e.stopPropagation(); setFoto((foto + 1) % jumlahFoto); }}
                aria-label="Foto berikutnya"
              >›</button>
            )}
          </motion.div>
        )}
      </AnimatePresence>
      <div className="tb-layar">
        <div
          className={`tb-sheet${menarik ? ' tb-sheet-tarik' : ''}`}
          ref={trek}
          tabIndex={0}
          role="region"
          aria-roledescription="korsel"
          aria-label={`Undangan ${nama}`}
          onPointerDown={mulaiGeser}
          onPointerMove={gerakGeser}
          onPointerUp={lepasGeser}
          onPointerCancel={lepasGeser}
          style={{
            transform: `translate3d(calc(${-halamanAktif * 100}% + ${geser}px), 0, 0)`,
            transition: menarik ? 'none' : 'transform 560ms cubic-bezier(0.22, 1, 0.36, 1)',
          }}
        >
          {halaman.map((h, i) => (
            <section
              key={h.kunci}
              className="tb-halaman"
              role="group"
              aria-roledescription="halaman"
              aria-label={`${i + 1} dari ${totalHalaman}: ${h.judul}`}
            >
              <div className="tb-isi">{h.isi}</div>
            </section>
          ))}
        </div>

        <div className="tb-progres" aria-hidden>
          <span
            style={{
              width: `${Math.min(100, Math.max(4, ((halamanAktif + -geser / lebar) / Math.max(1, totalHalaman - 1)) * 100))}%`,
            }}
          />
        </div>

        <nav className="tb-nav" aria-label="Navigasi halaman undangan">
          <button
            type="button"
            className="tb-panah"
            onClick={() => keHalaman(halamanAktif - 1)}
            disabled={halamanAktif === 0}
            aria-label="Halaman sebelumnya"
          >
            ‹
          </button>
          <div className="tb-titik-wadah">
            {halaman.map((h, i) => (
              <button
                key={h.kunci}
                type="button"
                className="tb-titik"
                onClick={() => keHalaman(i)}
                aria-current={i === halamanAktif}
                aria-label={`Halaman ${i + 1}: ${h.judul}`}
              />
            ))}
          </div>
          <button
            type="button"
            className="tb-panah"
            onClick={() => keHalaman(halamanAktif + 1)}
            disabled={halamanAktif >= totalHalaman - 1}
            aria-label="Halaman berikutnya"
          >
            ›
          </button>
        </nav>
        <p className="tb-sr" aria-live="polite">
          {halaman[halamanAktif] ? `Halaman ${halamanAktif + 1} dari ${totalHalaman}: ${halaman[halamanAktif].judul}` : ''}
        </p>
      </div>
    </main>
  );
}
