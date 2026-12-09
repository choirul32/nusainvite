'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useMotionValue, useReducedMotion, useSpring, type Variants } from 'motion/react';
import { useRouter } from 'next/navigation';
import { Confetti, PesawatTerbang } from './tema-biru/animasi';
import { IkonPesawatIsi } from './tema-biru/ikon';
import PintuMasuk from './tema-biru/pintu-masuk';
import Lightbox from './tema-biru/lightbox';
import Korsel from './tema-biru/korsel';
import LayarTiket from './tema-biru/layar-tiket';
import { LayarProfil, LayarKisah } from './tema-biru/layar-kisah';
import LayarLokasi, { LayarAmplop } from './tema-biru/layar-lokasi';
import LayarRsvp from './tema-biru/layar-rsvp';
import LayarUcapan from './tema-biru/layar-ucapan';
import { adaProfil, namaSampul } from './tema-biru/teks';
import type { Props, Konteks, IsiHalaman, AsalFoto } from './tema-biru/tipe';

/* Tema Biru Senja — hanya memegang state dan kerangka (korsel, navigasi, lightbox,
   musik). Isi tiap halaman ada di tema-biru/layar-*.tsx. */

export default function TemaBiru(props: Props) {
  const { token, guest, acara, sesi, rsvp, statusRsvp, kadaluarsa, hadir, waktu, batasTeks, musikUrl, musikLabel, slug, ucapan, aksiUcapan, statusUcapan, pratinjau = false, dasarFoto, urlFoto: urlFotoProps, urlQr } = props;

  /* Foto dilayani dari basis yang dikirim server: /{slug}/to/{token} atau /p/{token}.
     Fallback /u/<token> hanya untuk pemanggil lama yang belum mengirim dasarFoto. */
  const dasarAset = dasarFoto || `/u/${token}`;
  const urlFoto = (slot: string | number) => (urlFotoProps
    ? urlFotoProps(typeof slot === 'number' ? 'galeri' : slot, typeof slot === 'number' ? slot : undefined)
    : `${dasarAset}/foto/${slot}`);

  const kurangi = Boolean(useReducedMotion());
  const router = useRouter();
  const trek = useRef<HTMLDivElement>(null);
  const [halamanAktif, setHalamanAktif] = useState(0);
  const [mulai, setMulai] = useState(false);
  const [terbang, setTerbang] = useState(false);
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
  const [toast, setToast] = useState('');
  const [foto, setFoto] = useState<number | null>(null);
  const [asalFoto, setAsalFoto] = useState<AsalFoto | null>(null);

  /* Lightbox dibuka dari thumbnail: simpan kotak asal untuk animasi zoom. */
  const bukaFoto = useCallback((i: number | null, asal?: AsalFoto | null) => {
    setAsalFoto(asal ?? null);
    setFoto(i);
  }, []);

  /* Tilt tiket mengikuti kursor (hanya mouse; sentuhan dipakai untuk geser). */
  const miringX = useSpring(useMotionValue(0), { stiffness: 150, damping: 18 });
  const miringY = useSpring(useMotionValue(0), { stiffness: 150, damping: 18 });
  const miringTiket = useCallback((e: React.PointerEvent<HTMLElement>) => {
    if (kurangi || e.pointerType !== 'mouse') return;
    const r = e.currentTarget.getBoundingClientRect();
    miringY.set(((e.clientX - r.left) / r.width - 0.5) * 6);
    miringX.set(-((e.clientY - r.top) / r.height - 0.5) * 6);
    /* Kilau mengikuti kursor di atas tiket (CSS memakai dua variabel ini). */
    e.currentTarget.style.setProperty('--tb-sheen-x', `${((e.clientX - r.left) / r.width) * 100}%`);
    e.currentTarget.style.setProperty('--tb-sheen-y', `${((e.clientY - r.top) / r.height) * 100}%`);
  }, [kurangi, miringX, miringY]);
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

  const kirimRsvp = useCallback(async (e: React.FormEvent<HTMLFormElement>) => {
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
        navigator.vibrate?.(25);
        router.refresh();
      } else {
        setHasilRsvp({ ok: false, teks: j.galat || 'Gagal menyimpan. Coba lagi.' });
      }
    } catch {
      setHasilRsvp({ ok: false, teks: 'Koneksi bermasalah. Coba lagi.' });
    } finally {
      setKirim(false);
    }
  }, [kirim, router, pratinjau]);

  const salinRekening = useCallback(async (teks: string) => {
    try {
      await navigator.clipboard.writeText(teks);
      setTersalin(true);
      setTimeout(() => setTersalin(false), 2000);
    } catch {
      setToast('Tidak bisa menyalin otomatis — tekan lama nomornya.');
    }
  }, []);

  /* Lagu instrumental bawaan Biru Senja; unggahan host di dashboard menimpanya. */
  const musikSumber = musikUrl || '/musik/biru-senja.mp3';

  /* Musik hanya bisa mulai dari sentuhan pengguna (aturan autoplay). */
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

  /* Dibuka hanya dari pintu masuk: mainkan transisi lepas landas dulu; konten
     baru dimount saat overlay mulai terbuka (lihat PesawatTerbang). */
  const bukaUndangan = useCallback(() => {
    setTerbang(true);
    mulaiMusik();
  }, [mulaiMusik]);
  const selesaikanTerbang = useCallback(() => setTerbang(false), []);

  /* Mode mendatar: layar penuh + kunci orientasi, hanya dari sentuhan pengguna. */
  const [mendatar, setMendatar] = useState(false);
  const [potret, setPotret] = useState(true);
  const [pesanMode, setPesanMode] = useState('');
  /* Dua langkah pintu masuk: minta layar penuh dulu, baru tombol buka.
     `penuhDitolak` baru bernilai true setelah peramban menolak/tidak mendukung
     layar penuh — saat itu tombol buka langsung ditampilkan. */
  const [penuhDitolak, setPenuhDitolak] = useState(false);

  useEffect(() => {
    if (!pesanMode) return;
    const t = setTimeout(() => setPesanMode(''), 7000);
    return () => clearTimeout(t);
  }, [pesanMode]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(''), 4500);
    return () => clearTimeout(t);
  }, [toast]);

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

  /* Minta layar penuh + kunci orientasi. TIDAK membuka undangan — itu tugas
     tombol terpisah, supaya menekan "Layar penuh" tidak melempar tamu ke halaman 1. */
  const mintaPenuh = useCallback(async () => {
    const el = document.documentElement as HTMLElement & { requestFullscreen?: () => Promise<void> };
    /* Peramban tanpa API layar penuh (mis. iOS Safari): langsung tampilkan tombol buka. */
    if (!el.requestFullscreen) {
      setPenuhDitolak(true);
      return;
    }
    try {
      if (!document.fullscreenElement) await el.requestFullscreen();
      const o = window.screen?.orientation as (ScreenOrientation & { lock?: (n: string) => Promise<void> }) | undefined;
      if (o?.lock) await o.lock('landscape');
      setPesanMode('');
    } catch {
      /* Ditolak: jangan kunci tamu di pintu masuk — tombol buka tetap tampil. */
      if (!document.fullscreenElement) setPenuhDitolak(true);
      else if (window.innerHeight >= window.innerWidth) {
        /* Layar penuh berhasil, tetapi kunci orientasi ditolak (mis. peramban desktop).
           Beri jalan keluar: putar manual atau lanjut tegak. */
        setPenuhDitolak(true);
        setPesanMode('Putar HP-mu mendatar, atau lanjut tegak saja.');
      }
    }
  }, []);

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
    : { sembunyi: { opacity: 0.3, y: 14 }, tampil: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.2, 0, 0, 1] } } };
  const wadah: Variants = kurangi ? {} : { tampil: { transition: { staggerChildren: 0.07, delayChildren: 0.04 } } };

  /* Sampul & tiket memakai nama panggilan (nama1/nama2); nama lengkap (mempelai1.nama)
     tampil di profil & itinerary. Aturannya ada di ./tema-biru/teks.ts supaya teruji. */
  const nama = namaSampul(acara);
  const sesi1 = sesi[0];
  const sesi2 = sesi[1];
  const kodeSesi = (label?: string) => {
    const n = (label || '').toLowerCase();
    if (n.includes('akad')) return 'AKD';
    if (n.includes('resepsi')) return 'RSP';
    return (label || '—').replace(/[^A-Za-z]/g, '').slice(0, 3).toUpperCase() || '—';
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
    if ((e.target as HTMLElement).closest('button, a, input, select, textarea, label')) return;
    mulaiSentuh.current = { x: e.clientX, y: e.clientY };
    arah.current = null;
  }, [kurangi]);

  const gerakGeser = useCallback((e: React.PointerEvent) => {
    const m = mulaiSentuh.current;
    if (!m) return;
    const dx = e.clientX - m.x;
    const dy = e.clientY - m.y;
    if (!arah.current && (Math.abs(dx) > 8 || Math.abs(dy) > 8)) {
      arah.current = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y';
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
  }, [halamanAktif]);

  const lepasGeser = useCallback((e: React.PointerEvent) => {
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
  }, [halamanAktif, keHalaman]);

  useEffect(() => {
    const el = trek.current;
    if (!el) return;
    const tombol = (e: KeyboardEvent) => {
      if (document.querySelector('.tb-lightbox')) return;
      if (e.key === 'ArrowRight') setHalamanAktif((i) => Math.min(i + 1, totalRef.current - 1));
      if (e.key === 'ArrowLeft') setHalamanAktif((i) => Math.max(i - 1, 0));
    };
    el.addEventListener('keydown', tombol);
    return () => el.removeEventListener('keydown', tombol);
  }, []);

  /* Profil & itinerary harus tetap tampil selama nama pasangan ada — sebelumnya hanya
     mengecek kutipan/profil detail, sehingga undangan yang baru diisi nama kehilangan
     seluruh halaman itinerary (termasuk nama orang tua dan detail acara). */
  const tampilProfil = adaProfil(acara);
  const adaKisah = acara.kisah.length > 0 || acara.galeri.length > 0;
  const adaAmplop = Boolean(acara.rekening || acara.kadoAlamat || acara.qrisPath);
  const adaUcapan = pratinjau || ucapan.length > 0 || Boolean(aksiUcapan && guest.nama);

  /* Urutan: tiket, [profil], [kisah], lokasi, [amplop], rsvp, [ucapan].
     Indeks RSVP dihitung tanpa halaman ucapan supaya tombol tiket tetap tepat. */
  const indeksRsvp = 1 + (tampilProfil ? 1 : 0) + (adaKisah ? 1 : 0) + 1 + (adaAmplop ? 1 : 0);
  const indeksUcapan = adaUcapan ? indeksRsvp + 1 : null;

  /* Callback stabil: kalau identitasnya berubah, timer transisi ikut diulang.
     Saat konten dimount, langsung antar ke layar yang punya pesan status dari
     form POST (RSVP/ucapan) supaya tamu tidak perlu mencari halamannya. */
  const tampilkanUndangan = useCallback(() => {
    setMulai(true);
    const target = statusUcapan && adaUcapan ? indeksRsvp + 1 : statusRsvp ? indeksRsvp : -1;
    if (target >= 0) setHalamanAktif(target);
  }, [statusUcapan, statusRsvp, adaUcapan, indeksRsvp]);

  const v: Konteks = {
    acara, guest, sesi, rsvp, waktu, batasTeks, token, slug, nama, ucapan, aksiUcapan, statusUcapan, pratinjau, sesi1, sesi2, kodeSesi,
    urlFoto, urlQr: urlQr ?? null, kurangi, muncul, wadah, hadir, kadaluarsa, kirim,
    hasilRsvp, kirimRsvp, salinRekening, tersalin, setFoto: bukaFoto, keHalaman, indeksRsvp, indeksUcapan,
    miringTiket, lepasMiring, miringX, miringY,
  };

  const halaman: IsiHalaman[] = [];
  const aktifKe = (i: number) => mulai && i === halamanAktif;
  halaman.push({ kunci: 'tiket', judul: 'Boarding pass', isi: <LayarTiket v={v} aktif={aktifKe(halaman.length)} /> });
  if (tampilProfil) halaman.push({ kunci: 'profil', judul: 'Itinerary & profil', isi: <LayarProfil v={v} aktif={aktifKe(halaman.length)} /> });
  if (adaKisah) halaman.push({ kunci: 'kisah', judul: 'Kisah & galeri', isi: <LayarKisah v={v} aktif={aktifKe(halaman.length)} /> });
  halaman.push({ kunci: 'lokasi', judul: 'Lokasi & protokol', isi: <LayarLokasi v={v} aktif={aktifKe(halaman.length)} /> });
  if (adaAmplop) halaman.push({ kunci: 'amplop', judul: 'Amplop digital', isi: <LayarAmplop v={v} aktif={aktifKe(halaman.length)} /> });
  halaman.push({ kunci: 'rsvp', judul: 'Konfirmasi RSVP', isi: <LayarRsvp v={v} aktif={aktifKe(halaman.length)} /> });
  if (adaUcapan) halaman.push({ kunci: 'ucapan', judul: 'Ucapan & doa', isi: <LayarUcapan v={v} aktif={aktifKe(halaman.length)} /> });

  const totalHalaman = halaman.length;
  useEffect(() => {
    totalRef.current = totalHalaman;
  }, [totalHalaman]);

  /* 0 di halaman pertama, 1 di halaman terakhir; dipakai langit senja progresif. */
  const kemajuan = totalHalaman > 1
    ? Math.min(1, Math.max(0, (halamanAktif - geser / (lebar || 1)) / (totalHalaman - 1)))
    : 0;

  return (
    <main className={`tb${mulai ? ' tb-mulai' : ''}`} style={{ '--tb-maju': kemajuan } as React.CSSProperties}>
      <div className="tb-senja" aria-hidden>
        <span className="tb-senja-bara" />
        <span className="tb-bintang" />
      </div>
      {/* Langit bergerak di layar pembuka (awan + pesawat melintas). */}
      {!mulai && (
        <div className="tbx-langit" aria-hidden>
          <i className="tbx-awan" style={{ top: '12%' }} />
          <i className="tbx-awan" style={{ top: '68%', animationDelay: '-11s' }} />
          <i className="tbx-awan" style={{ top: '84%', animationDelay: '-20s', animationDuration: '34s' }} />
          <span className="tbx-lintas"><IkonPesawatIsi size={34} /></span>
        </div>
      )}

      {terbang && (
        <PesawatTerbang
          onTampil={tampilkanUndangan}
          onSelesai={selesaikanTerbang}
        />
      )}

      {!mulai && (
        <PintuMasuk
          v={v}
          potret={potret}
          siap={!potret && (mendatar || penuhDitolak)}
          bisaPenuh={!penuhDitolak}
          penuhAktif={mendatar}
          pesanMode={pesanMode}
          bukaUndangan={bukaUndangan}
          mintaPenuh={mintaPenuh}
          urlFoto={urlFoto}
        />
      )}

      {mulai && (
        <button
          type="button"
          className={`tb-keluar${mendatar ? ' tb-keluar-aktif' : ''}`}
          onClick={mendatar ? keluarMendatar : mintaPenuh}
          aria-label={mendatar ? 'Keluar dari layar penuh' : 'Buka layar penuh'}
        >
          {mendatar ? '✕ Keluar' : '⤢ Layar penuh'}
        </button>
      )}

      {musikSumber && (
        <>
          <audio ref={audioRef} src={musikSumber} loop preload="none" onPlay={() => setMusikJalan(true)} onPause={() => setMusikJalan(false)} />
          {mulai && (
            <button
              type="button"
              className={`tb-musik${musikJalan ? ' tb-musik-aktif' : ''}`}
              onClick={ketukMusik}
              aria-pressed={musikJalan}
              aria-label={musikJalan ? 'Jeda musik latar' : 'Putar musik latar'}
              title={musikLabel || 'Musik latar Biru Senja'}
            >
              {musikJalan ? (
                <>
                  <span className="tb-musik-bars" aria-hidden><i /><i /><i /></span> Jeda
                </>
              ) : '♪ Putar'}
            </button>
          )}
        </>
      )}

      {mulai && (toast || pesanMode) && <p className="tb-toast" role="status">{toast || pesanMode}</p>}

      <div className="tb-orb tb-orb-a" style={{ transform: `translate3d(${geser * -0.08}px, 0, 0)` }} aria-hidden />
      <div className="tb-orb tb-orb-b" style={{ transform: `translate3d(${geser * 0.12}px, 0, 0)` }} aria-hidden />
      {pesta > 0 && !kurangi && <Confetti key={pesta} />}

      <Lightbox
        foto={foto}
        jumlah={jumlahFoto}
        keterangan={acara.galeriKeterangan}
        srcFoto={urlFoto}
        kurangi={kurangi}
        asal={asalFoto}
        onTutup={() => { setFoto(null); setAsalFoto(null); }}
        onGeser={(i) => setFoto(i)}
      />

      <Korsel
        halaman={halaman}
        aktif={halamanAktif}
        geser={geser}
        menarik={menarik}
        lebar={lebar}
        nama={nama}
        trek={trek}
        onMulaiGeser={mulaiGeser}
        onGerakGeser={gerakGeser}
        onLepasGeser={lepasGeser}
        onKeHalaman={keHalaman}
      />
    </main>
  );
}
