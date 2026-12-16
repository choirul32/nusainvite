'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useReducedMotion, type Variants } from 'motion/react';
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
import { useGeser } from './tema-biru/pakai-geser';
import { useRsvp } from './tema-biru/pakai-rsvp';
import { useMiring } from './tema-biru/pakai-miring';
import { useLayarPenuh } from './tema-biru/pakai-layar-penuh';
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
  const { trek, halamanAktif, setHalamanAktif, geser, menarik, lebar, totalRef, keHalaman, mulaiGeser, gerakGeser, lepasGeser } = useGeser(kurangi);
  const { kirim, hasilRsvp, kirimRsvp, pesta, tersalin, salinRekening, toast } = useRsvp(statusRsvp, pratinjau);
  const { miringX, miringY, miringTiket, lepasMiring } = useMiring(kurangi);
  const { mendatar, potret, pesanMode, penuhDitolak, mintaPenuh, keluarMendatar } = useLayarPenuh();
  const [mulai, setMulai] = useState(false);
  const [terbang, setTerbang] = useState(false);
  const [foto, setFoto] = useState<number | null>(null);
  const [asalFoto, setAsalFoto] = useState<AsalFoto | null>(null);

  /* Lightbox dibuka dari thumbnail: simpan kotak asal untuk animasi zoom. */
  const bukaFoto = useCallback((i: number | null, asal?: AsalFoto | null) => {
    setAsalFoto(asal ?? null);
    setFoto(i);
  }, []);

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
  }, [statusUcapan, statusRsvp, adaUcapan, indeksRsvp, setHalamanAktif]);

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
  }, [totalHalaman, totalRef]);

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
