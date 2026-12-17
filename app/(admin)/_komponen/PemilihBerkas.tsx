'use client';

import { useEffect, useRef, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { buttonVariants } from '@/components/ui/button';
import { cn } from '@/components/utils';
import { periksaBerkas, periksaHasilKecil, type JenisBerkas } from '@/lib/berkas';
import { TOMBOL } from '../dasbor/_beranda/gaya';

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
      <label htmlFor={nama} className="mb-1.5 block text-[13px] font-medium text-muted-foreground">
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
        className="sr-only"
      />

      <div className="flex flex-wrap items-start gap-3">
        <div
          className="flex size-24 shrink-0 items-center justify-center overflow-hidden rounded-lg border-[1.5px] border-dashed border-input bg-muted p-1 text-center text-xs text-muted-foreground"
        >
          {status.fase === 'menyiapkan' ? (
            <Loader2 className="size-5 animate-spin motion-reduce:animate-none" aria-hidden="true" />
          ) : pratinjau && jenis === 'gambar' ? (
            <img src={pratinjau} alt="" className="size-full rounded-md object-cover" />
          ) : (
            <span>{jenis === 'audio' ? '♪' : 'Berkas'}</span>
          )}
        </div>

        <div className="grid min-w-0 flex-1 gap-1">
          <div className="flex flex-wrap items-center gap-1">
            <button
              type="button"
              onClick={() => acuan.current?.click()}
              className={buttonVariants({ variant: 'outline', className: cn(TOMBOL, 'bg-card') })}
            >
              {siap ? 'Ganti berkas' : `Pilih ${jenis === 'gambar' ? 'foto' : 'berkas'}`}
            </button>
            {siap ? (
              <button
                type="button"
                onClick={bersihkan}
                className={buttonVariants({ variant: 'ghost', className: cn(TOMBOL, 'text-bahaya hover:bg-bahaya-latar hover:text-bahaya') })}
              >
                Batalkan
              </button>
            ) : null}
          </div>

          {status.fase === 'menyiapkan' ? (
            <p role="status" className="text-[13px] text-muted-foreground">
              Menyiapkan {namaBerkas}…
            </p>
          ) : null}

          {siap ? (
            <p role="status" className="text-[13px] wrap-anywhere text-sukses">
              {status.nama} · {status.keterangan}
            </p>
          ) : null}

          {status.fase === 'galat' ? (
            <p role="alert" className="text-[13px] text-bahaya">{status.pesan}</p>
          ) : null}

          {bantuan && status.fase === 'kosong' ? (
            <p className="text-[13px] text-muted-foreground">{bantuan}</p>
          ) : null}

          {pratinjau && jenis === 'audio' ? (
            <audio controls src={pratinjau} className="mt-0.5 h-9 w-full max-w-72" />
          ) : null}
        </div>
      </div>
    </div>
  );
}
