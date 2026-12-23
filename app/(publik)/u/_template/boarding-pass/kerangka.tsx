'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'motion/react';
import PintuMasuk from './pintu-masuk';
import Lightbox from './lightbox';
import Korsel from './korsel';
import LayarTiket from './layar-tiket';
import LayarPaspor from './layar-paspor';
import LayarKisah from './layar-kisah';
import LayarJadwal from './layar-jadwal';
import LayarRsvp from './layar-rsvp';
import LayarKado from './layar-kado';
import LayarUcapan from './layar-ucapan';
import { bunyiCap, bunyiTirai } from './bunyi';
import { useGeser } from './pakai-geser';
import { useRsvp } from './pakai-rsvp';
import { useLayarPenuh } from './pakai-layar-penuh';
import { adaProfil, kodeNama, namaSampul, nomorPenerbangan } from './teks';
import type { Props, Konteks, IsiHalaman, AsalFoto, KunciHalaman } from './tipe';

/* Boarding Pass "Love Airlines" (retro 60-an). Berkas ini hanya memegang state dan
   kerangka: pintu masuk, korsel, lightbox, musik. Isi tiap halaman ada di layar-*.tsx. */

const JUDUL: Record<KunciHalaman, string> = {
  tiket: 'Boarding pass',
  paspor: 'Paspor mempelai',
  kisah: 'Kisah & kartu pos',
  jadwal: 'Jadwal & lokasi',
  rsvp: 'Check-in RSVP',
  kado: 'Kado',
  ucapan: 'Ucapan & doa',
};

const LAYAR = {
  tiket: LayarTiket,
  paspor: LayarPaspor,
  kisah: LayarKisah,
  jadwal: LayarJadwal,
  rsvp: LayarRsvp,
  kado: LayarKado,
  ucapan: LayarUcapan,
};

/** Lama tirai terbuka dan jendela membesar sebelum tiket muncul (ms). */
const LAMA_TIRAI = 2700;

export default function Kerangka(props: Props) {
  const { guest, acara, sesi, statusRsvp, statusUcapan, ucapan, aksiUcapan, musikUrl, musikLabel, foto, pratinjau = false } = props;
  const kurangi = Boolean(useReducedMotion());
  const nama = namaSampul(acara);

  const daftar: KunciHalaman[] = ['tiket'];
  if (adaProfil(acara)) daftar.push('paspor');
  if (acara.kisah.length > 0 || foto.galeri.length > 0) daftar.push('kisah');
  daftar.push('jadwal', 'rsvp');
  if (acara.rekening || acara.kadoAlamat || foto.qris) daftar.push('kado');
  if (pratinjau || ucapan.length > 0 || (aksiUcapan && guest.nama)) daftar.push('ucapan');

  const { trek, halamanAktif, setHalamanAktif, geser, menarik, totalRef, keHalaman: keIndeks, mulaiGeser, gerakGeser, lepasGeser } = useGeser(kurangi);
  const total = daftar.length;
  useEffect(() => { totalRef.current = total; }, [total, totalRef]);

  const [capKe, setCapKe] = useState(0);
  const audioRef = useRef<HTMLAudioElement>(null);
  const tundaCap = useRef<ReturnType<typeof setTimeout>[]>([]);
  useEffect(() => () => tundaCap.current.forEach(clearTimeout), []);

  /* Hadir tersimpan: kembali ke tiket, lalu cap jatuh dan QR terbuka. */
  const setelahRsvp = useCallback((hadir: boolean) => {
    tundaCap.current.forEach(clearTimeout);
    if (!hadir) {
      setCapKe(0);
      return;
    }
    tundaCap.current = [
      setTimeout(() => {
        keIndeks(0);
        setCapKe((n) => n + 1);
      }, 700),
      setTimeout(() => {
        navigator.vibrate?.(35);
        if (audioRef.current && !audioRef.current.paused) bunyiCap();
      }, 1480),
    ];
  }, [keIndeks]);

  const { kirim, hasilRsvp, kirimRsvp, tersalin, salinRekening, toast } = useRsvp(statusRsvp, pratinjau, setelahRsvp);
  const { mendatar, potret, pesanMode, penuhDitolak, mintaPenuh, keluarMendatar } = useLayarPenuh();

  /* Musik hanya bisa mulai dari sentuhan pengguna (aturan autoplay). */
  const [musikJalan, setMusikJalan] = useState(false);
  const mulaiMusik = useCallback(() => {
    audioRef.current?.play().catch(() => setMusikJalan(false));
  }, []);
  const ketukMusik = () => {
    if (audioRef.current?.paused) mulaiMusik();
    else audioRef.current?.pause();
  };

  /* pintu → tirai (tirai naik, jendela membesar) → mulai. */
  const [tahap, setTahap] = useState<'pintu' | 'tirai' | 'mulai'>('pintu');
  const mulai = tahap === 'mulai';
  const bukaTirai = useCallback(() => {
    setTahap('tirai');
    bunyiTirai();
    mulaiMusik();
  }, [mulaiMusik]);

  /* Setelah POST biasa (tanpa fetch) tamu langsung diantar ke layar yang membawa pesan. */
  const awal = Math.max(0, statusUcapan ? daftar.indexOf('ucapan') : statusRsvp ? daftar.indexOf('rsvp') : 0);
  useEffect(() => {
    if (tahap !== 'tirai') return;
    const t = setTimeout(() => {
      setHalamanAktif(awal);
      setTahap('mulai');
    }, kurangi ? 900 : LAMA_TIRAI);
    return () => clearTimeout(t);
  }, [tahap, kurangi, awal, setHalamanAktif]);

  const [bukaan, setBukaan] = useState<{ i: number; asal: AsalFoto | null } | null>(null);
  const jumlahFoto = foto.galeri.length;
  const adaBukaan = bukaan !== null;
  useEffect(() => {
    if (!adaBukaan) return;
    const pindah = (arah: number) => setBukaan((b) => b && { ...b, i: (b.i + arah + jumlahFoto) % jumlahFoto });
    const tombol = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setBukaan(null);
      if (e.key === 'ArrowRight') pindah(1);
      if (e.key === 'ArrowLeft') pindah(-1);
    };
    window.addEventListener('keydown', tombol);
    return () => window.removeEventListener('keydown', tombol);
  }, [adaBukaan, jumlahFoto]);

  const v: Konteks = {
    ...props,
    hadir: props.hadir || capKe > 0,
    nama,
    kode1: kodeNama(acara.nama1 || acara.mempelai1.nama),
    kode2: kodeNama(acara.nama2 || acara.mempelai2.nama),
    penerbangan: nomorPenerbangan(sesi[0]?.mulai, sesi[0]?.zona),
    kurangi, kirim, hasilRsvp, kirimRsvp, capKe, salinRekening, tersalin,
    setFoto: (i, asal) => setBukaan(i === null ? null : { i, asal: asal ?? null }),
    keHalaman: (k) => keIndeks(daftar.indexOf(k)),
    adaHalaman: (k) => daftar.includes(k),
  };

  const halaman: IsiHalaman[] = daftar.map((kunci, i) => {
    const Layar = LAYAR[kunci];
    return { kunci, judul: JUDUL[kunci], isi: <Layar v={v} aktif={mulai && i === halamanAktif} /> };
  });

  return (
    <main className={`lv lv-tahap-${tahap}`}>
      {/* Lagu bawaan; unggahan host di dashboard menimpanya. */}
      <audio ref={audioRef} src={musikUrl || '/musik/biru-senja.mp3'} loop preload="none" onPlay={() => setMusikJalan(true)} onPause={() => setMusikJalan(false)} />

      {!mulai && (
        <PintuMasuk
          v={v}
          potret={potret}
          siap={!potret && (mendatar || penuhDitolak)}
          bisaPenuh={!penuhDitolak}
          penuhAktif={mendatar}
          pesanMode={pesanMode}
          terbuka={tahap === 'tirai'}
          bukaTirai={bukaTirai}
          mintaPenuh={mintaPenuh}
        />
      )}

      {mulai && (
        <>
          <Korsel
            halaman={halaman}
            aktif={halamanAktif}
            hadir={v.hadir}
            geser={geser}
            menarik={menarik}
            nama={nama}
            trek={trek}
            onMulaiGeser={mulaiGeser}
            onGerakGeser={gerakGeser}
            onLepasGeser={lepasGeser}
            onKeHalaman={keIndeks}
          />
          <button
            type="button"
            className="lv-kendali lv-musik"
            onClick={ketukMusik}
            aria-pressed={musikJalan}
            aria-label={musikJalan ? 'Jeda musik latar' : 'Putar musik latar'}
            title={musikLabel || 'Musik latar'}
          >
            {musikJalan ? <span className="lv-bar" aria-hidden><i /><i /><i /></span> : <span aria-hidden>♪</span>}
            {musikJalan ? 'Jeda' : 'Putar'}
          </button>
          <button
            type="button"
            className="lv-kendali lv-penuh"
            onClick={mendatar ? keluarMendatar : mintaPenuh}
            aria-label={mendatar ? 'Keluar dari layar penuh' : 'Buka layar penuh'}
          >
            {mendatar ? '✕ Keluar' : '⤢ Penuh'}
          </button>
          {(toast || pesanMode) && <p className="lv-toast" role="status">{toast || pesanMode}</p>}
        </>
      )}

      <Lightbox
        foto={bukaan?.i ?? null}
        jumlah={jumlahFoto}
        keterangan={acara.galeriKeterangan}
        srcFoto={(i) => foto.galeri[i]}
        kurangi={kurangi}
        asal={bukaan?.asal}
        onTutup={() => setBukaan(null)}
        onGeser={(i) => setBukaan((b) => b && { ...b, i })}
      />
    </main>
  );
}
