'use client';

import { useEffect, useRef, useState } from 'react';
import { periksaBerkas, periksaHasilKecil, type JenisBerkas } from '@/lib/berkas';

/* Pemilih berkas dengan pratinjau, dipakai semua form unggah dashboard.

   Kenapa ada: input <input type="file"> polos tidak memberi tahu apa pun setelah berkas
   dipilih — tidak ada gambar, nama, ukuran, atau tanda berkas sedang disiapkan. Untuk foto
   besar, pengecilan di browser (createImageBitmap + canvas) bisa berjalan beberapa detik
   dan sebelumnya hanya diberi teks kecil, sehingga terasa seperti tidak terjadi apa-apa.

   Komponen ini generik: `jenis="gambar"` menampilkan thumbnail dan mengecilkan foto ke
   batas unggah; jenis lain (audio, dokumen) menampilkan nama, ukuran, dan pemutar ringkas
   tanpa mengubah berkasnya. Berkas yang terlalu besar ditolak di sini, bukan setelah upload.

   Nilai tetap dikirim lewat <input type="file" name=...> yang sama seperti sebelumnya,
   jadi route unggah di server tidak perlu berubah. */

type Jenis = JenisBerkas;

type Status =
  | { fase: 'kosong' }
  | { fase: 'menyiapkan' }
  | { fase: 'siap'; nama: string; keterangan: string }
  | { fase: 'galat'; pesan: string };

/* `berkas` sengaja tidak membatasi jenis: dipakai untuk unggahan yang divalidasi
   sepenuhnya di server (mis. bukti transfer), jadi tidak perlu menyempitkan pilihan. */
const TERIMA: Record<Jenis, string | undefined> = {
  gambar: 'image/jpeg,image/png,image/webp',
  audio: 'audio/mpeg,audio/mp4,audio/ogg',
  berkas: undefined,
};

export default function PemilihBerkas({
  nama,
  label,
  jenis = 'berkas',
  maksByte,
  maksSisi = 1600,
  bantuan,
}: {
  nama: string;
  label: string;
  jenis?: Jenis;
  /** Batas ukuran setelah diproses. Berkas di atas batas ditolak sebelum dikirim. */
  maksByte?: number;
  /** Sisi terpanjang untuk foto (hanya jenis gambar). */
  maksSisi?: number;
  bantuan?: string;
}) {
  const acuan = useRef<HTMLInputElement>(null);
  const [status, setStatus] = useState<Status>({ fase: 'kosong' });
  const [pratinjau, setPratinjau] = useState<string | null>(null);
  const [namaBerkas, setNamaBerkas] = useState('');

  /* Object URL harus dilepas, kalau tidak blob foto tetap ditahan memori selama tab hidup. */
  useEffect(() => () => { if (pratinjau) URL.revokeObjectURL(pratinjau); }, [pratinjau]);

  function bersihkan() {
    if (pratinjau) URL.revokeObjectURL(pratinjau);
    setPratinjau(null);
    setNamaBerkas('');
    setStatus({ fase: 'kosong' });
    if (acuan.current) acuan.current.value = '';
  }

  async function pilih(e: React.ChangeEvent<HTMLInputElement>) {
    const input = e.currentTarget;
    const f = input.files?.[0];
    if (!f) return bersihkan();

    setNamaBerkas(f.name);
    setStatus({ fase: 'menyiapkan' });

    const awal = periksaBerkas({ jenis, tipe: f.type, ukuran: f.size, nama: f.name, maksByte });
    if (!awal.ok) {
      /* Kosongkan input: berkas yang ditolak tidak boleh ikut terkirim saat form disimpan. */
      input.value = '';
      if (pratinjau) URL.revokeObjectURL(pratinjau);
      setPratinjau(null);
      setStatus({ fase: 'galat', pesan: awal.pesan });
      return;
    }

    /* Selain gambar, berkas dikirim apa adanya: musik dan dokumen tidak bisa divalidasi
       ulang di browser tanpa menambah dependensi, dan server sudah memeriksa isinya. */
    if (jenis !== 'gambar') {
      setPratinjau(URL.createObjectURL(f));
      setStatus({ fase: 'siap', nama: f.name, keterangan: awal.keterangan });
      return;
    }

    try {
      const bmp = await createImageBitmap(f);
      const skala = Math.min(1, maksSisi / Math.max(bmp.width, bmp.height));
      const c = document.createElement('canvas');
      c.width = Math.max(1, Math.round(bmp.width * skala));
      c.height = Math.max(1, Math.round(bmp.height * skala));
      const ctx = c.getContext('2d');
      if (!ctx) throw new Error('canvas');
      ctx.fillStyle = '#fff';
      ctx.fillRect(0, 0, c.width, c.height);
      ctx.drawImage(bmp, 0, 0, c.width, c.height);
      bmp.close?.();
      const blob = await new Promise<Blob | null>((r) => c.toBlob(r, 'image/jpeg', 0.82));
      if (!blob) throw new Error('blob');

      const baru = new File([blob], `${f.name.replace(/\.[^.]+$/, '') || 'foto'}.jpg`, { type: 'image/jpeg' });
      const dt = new DataTransfer();
      dt.items.add(baru);
      input.files = dt.files;

      const hasil = periksaHasilKecil({ ukuran: baru.size, asli: f.size, maksByte });
      if (!hasil.ok) {
        /* Hasil pengecilan masih terlalu besar: jangan biarkan berkas itu tersimpan di input. */
        input.value = '';
        if (pratinjau) URL.revokeObjectURL(pratinjau);
        setPratinjau(null);
        setStatus({ fase: 'galat', pesan: hasil.pesan });
        return;
      }
      setPratinjau(URL.createObjectURL(baru));
      setStatus({ fase: 'siap', nama: baru.name, keterangan: hasil.keterangan });
    } catch {
      /* Pengecilan gagal (mis. format tak dikenal canvas): kirim apa adanya bila muat. */
      setPratinjau(URL.createObjectURL(f));
      setStatus({ fase: 'siap', nama: f.name, keterangan: awal.keterangan });
    }
  }

  const siap = status.fase === 'siap';

  return (
    <div>
      <label htmlFor={nama} style={{ display: 'block', fontSize: 11.5, color: '#55617A', letterSpacing: '.05em', marginBottom: 4 }}>
        {label}
      </label>

      {/* Input asli tetap ada dan tetap bernama sama: route unggah tidak perlu tahu apa pun
          soal pratinjau atau pengecilan. sr-only agar tetap bisa difokus pembaca layar. */}
      <input
        ref={acuan}
        id={nama}
        type="file"
        name={nama}
        accept={TERIMA[jenis]}
        onChange={pilih}
        style={{
          position: 'absolute', width: 1, height: 1, padding: 0, margin: -1,
          overflow: 'hidden', clip: 'rect(0 0 0 0)', whiteSpace: 'nowrap', border: 0,
        }}
      />

      <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start', flexWrap: 'wrap' }}>
        <div
          style={{
            width: 96, height: 96, flex: 'none', borderRadius: 10, overflow: 'hidden',
            background: '#F0F1F6', border: '1.5px dashed #C9D0E0',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            color: '#8B98B0', fontSize: 11, textAlign: 'center', padding: 4,
          }}
        >
          {status.fase === 'menyiapkan' ? (
            <span
              aria-hidden="true"
              style={{
                width: 18, height: 18, borderRadius: '50%',
                border: '2px solid #C9D0E0', borderTopColor: '#14233B',
                display: 'inline-block', animation: 'nx-putar .7s linear infinite',
              }}
            />
          ) : pratinjau && jenis === 'gambar' ? (
            <img src={pratinjau} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          ) : (
            <span>{jenis === 'audio' ? '♪' : 'Berkas'}</span>
          )}
        </div>

        <div style={{ display: 'grid', gap: 4, minWidth: 0, flex: 1 }}>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
            <button
              type="button"
              onClick={() => acuan.current?.click()}
              style={{
                background: '#fff', color: '#14233B', border: '1.5px solid #C9D0E0',
                borderRadius: 9, padding: '7px 12px', fontSize: 12.5, cursor: 'pointer',
              }}
            >
              {siap ? 'Ganti berkas' : `Pilih ${jenis === 'gambar' ? 'foto' : 'berkas'}`}
            </button>
            {siap ? (
              <button
                type="button"
                onClick={bersihkan}
                style={{ background: 'transparent', border: 0, color: '#8A1F1F', fontSize: 12, cursor: 'pointer', padding: 0 }}
              >
                batalkan
              </button>
            ) : null}
          </div>

          {status.fase === 'menyiapkan' ? (
            <p role="status" style={{ margin: 0, fontSize: 11.5, color: '#55617A' }}>
              Menyiapkan {namaBerkas}…
            </p>
          ) : null}

          {siap ? (
            <p role="status" style={{ margin: 0, fontSize: 11.5, color: '#1B7A4B', overflowWrap: 'anywhere' }}>
              {status.nama} · {status.keterangan}
            </p>
          ) : null}

          {status.fase === 'galat' ? (
            <p role="alert" style={{ margin: 0, fontSize: 11.5, color: '#8A1F1F' }}>{status.pesan}</p>
          ) : null}

          {bantuan && status.fase === 'kosong' ? (
            <p style={{ margin: 0, fontSize: 11, color: '#8B98B0' }}>{bantuan}</p>
          ) : null}

          {pratinjau && jenis === 'audio' ? (
            <audio controls src={pratinjau} style={{ width: '100%', maxWidth: 280, height: 32, marginTop: 2 }} />
          ) : null}
        </div>
      </div>
    </div>
  );
}
