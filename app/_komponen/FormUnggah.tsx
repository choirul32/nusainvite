'use client';

import { Fragment, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { tampilkanToast } from '../dasbor/_ui/klien';

/* Form unggah berkas dengan umpan balik "Mengunggah… n%".
   Form dikirim lewat XMLHttpRequest supaya progres unggah bisa dibaca. Route unggah
   membalas redirect 303 ke dashboard dengan ?ok=/?err=. Halaman tidak dimuat ulang:
   pesannya dibaca dari URL akhir (responseURL) dan tampil sebagai toast, lalu data
   disegarkan lewat router.refresh() supaya posisi layar tetap. */
export default function FormUnggah({
  aksi,
  children,
  gaya,
  label,
  gayaTombol,
  nonaktif = false,
  wajibBerkas = false,
  catatan,
}: {
  aksi: string;
  children: React.ReactNode;
  gaya?: React.CSSProperties;
  label: string;
  gayaTombol?: React.CSSProperties;
  nonaktif?: boolean;
  /** Form yang hanya menambah/mengganti berkas. Form yang bisa dipakai untuk menghapus
      tanpa berkas baru (QRIS, foto mempelai) membiarkannya false. */
  wajibBerkas?: boolean;
  catatan?: React.ReactNode;
}) {
  const acuan = useRef<HTMLFormElement>(null);
  const router = useRouter();
  /* Dinaikkan setelah unggah berhasil: isi form (pemilih berkas + pratinjaunya) dipasang ulang kosong. */
  const [putaran, setPutaran] = useState(0);
  const [sedang, setSedang] = useState(false);
  const [persen, setPersen] = useState(0);
  const [menyimpan, setMenyimpan] = useState(false);
  const [galat, setGalat] = useState('');

  function kirim(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (sedang || nonaktif || !acuan.current) return;
    const form = acuan.current;
    const data = new FormData(form);

    /* Form yang hanya menambah/mengganti berkas wajib membawa satu berkas. Form yang juga
       bisa dipakai untuk menghapus (QRIS, foto mempelai) tidak wajib, supaya "centang hapus
       lalu simpan" tidak diblokir dengan pesan "pilih berkas dulu". */
    if (wajibBerkas) {
      const adaBerkas = [...data.values()].some((v) => v instanceof File && v.size > 0);
      if (!adaBerkas) {
        setGalat('Pilih berkas dulu sebelum mengunggah.');
        return;
      }
    }

    const xhr = new XMLHttpRequest();
    xhr.open('POST', form.action);
    xhr.upload.onprogress = (ev) => {
      if (ev.lengthComputable) setPersen(Math.min(99, Math.round((ev.loaded / ev.total) * 100)));
    };
    /* Sampai 99% itu kirim byte; sisanya server memvalidasi dan menyimpan ke storage.
       Tanpa fase ini, tombol terlihat menggantung di 99% tanpa penjelasan. */
    xhr.upload.onload = () => setMenyimpan(true);
    xhr.onload = () => {
      setSedang(false);
      setMenyimpan(false);
      if (xhr.status >= 200 && xhr.status < 400 && xhr.responseURL) {
        const q = new URL(xhr.responseURL).searchParams;
        const salah = q.get('err');
        if (salah) {
          /* Gagal: berkas pilihan dibiarkan supaya bisa langsung dicoba lagi. */
          setGalat(salah);
          tampilkanToast(salah, true);
          return;
        }
        tampilkanToast(q.get('ok') || 'Tersimpan');
        setPutaran((n) => n + 1);
        router.refresh();
        return;
      }
      setGalat(`Gagal mengunggah (kode ${xhr.status}). Coba lagi.`);
    };
    xhr.onerror = () => {
      setSedang(false);
      setMenyimpan(false);
      setGalat('Koneksi bermasalah saat mengunggah. Coba lagi.');
    };
    setGalat('');
    setPersen(0);
    setMenyimpan(false);
    setSedang(true);
    xhr.send(data);
  }

  const mati = sedang || nonaktif;

  return (
    <form ref={acuan} action={aksi} method="post" encType="multipart/form-data" style={gaya} onSubmit={kirim}>
      <Fragment key={putaran}>{children}</Fragment>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
        <button
          type="submit"
          disabled={mati}
          aria-busy={sedang || undefined}
          style={{
            ...gayaTombol,
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 8,
            opacity: mati ? 0.62 : 1,
            cursor: sedang ? 'progress' : nonaktif ? 'not-allowed' : gayaTombol?.cursor || 'pointer',
          }}
        >
          {sedang ? (
            <>
              <span
                aria-hidden="true"
                style={{
                  width: 13, height: 13, borderRadius: '50%',
                  border: '2px solid currentColor', borderTopColor: 'transparent',
                  display: 'inline-block', animation: 'nx-putar .7s linear infinite', flex: 'none',
                }}
              />
              {menyimpan ? 'Menyimpan…' : `Mengunggah… ${persen}%`}
            </>
          ) : (
            label
          )}
        </button>
        {catatan}
      </div>
      {sedang ? (
        <div style={{ display: 'grid', gap: 4 }}>
          {/* Bilah progres: persentase saja mudah terlewat, apalagi saat unggahan cepat. */}
          <div
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={menyimpan ? 100 : persen}
            style={{ height: 5, background: '#E4E0D6', borderRadius: 999, overflow: 'hidden' }}
          >
            <div
              style={{
                width: `${menyimpan ? 100 : Math.max(3, persen)}%`,
                height: '100%',
                background: menyimpan ? '#1B7A4B' : '#F2A93B',
                transition: 'width .2s ease',
              }}
            />
          </div>
          <p role="status" style={{ fontSize: 12, color: '#55617A', margin: 0 }}>
            {menyimpan
              ? 'Berkas terkirim. Server sedang memvalidasi dan menyimpan…'
              : `Mengunggah berkas… ${persen}%. Jangan tutup halaman ini.`}
          </p>
        </div>
      ) : null}
      {galat ? (
        <p role="alert" style={{ fontSize: 12.5, color: '#8A1F1F', background: '#FDECEC', padding: '8px 10px', borderRadius: 8, margin: '2px 0 0' }}>
          {galat}
        </p>
      ) : null}
    </form>
  );
}
