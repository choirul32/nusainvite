'use client';

import { useRef, useState } from 'react';

/* Form unggah berkas dengan umpan balik "Mengunggah… n%".
   Form dikirim lewat XMLHttpRequest supaya progres unggah bisa dibaca. Route unggah
   membalas redirect 303 ke dashboard dengan pesan ok/err, jadi setelah selesai kita
   ikuti URL akhirnya (responseURL) agar pesan status tetap tampil. */
export default function FormUnggah({
  aksi,
  children,
  gaya,
  label,
  gayaTombol,
  nonaktif = false,
  catatan,
}: {
  aksi: string;
  children: React.ReactNode;
  gaya?: React.CSSProperties;
  label: string;
  gayaTombol?: React.CSSProperties;
  nonaktif?: boolean;
  catatan?: React.ReactNode;
}) {
  const acuan = useRef<HTMLFormElement>(null);
  const [sedang, setSedang] = useState(false);
  const [persen, setPersen] = useState(0);
  const [galat, setGalat] = useState('');

  function kirim(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (sedang || nonaktif || !acuan.current) return;
    const form = acuan.current;
    const data = new FormData(form);
    const xhr = new XMLHttpRequest();
    xhr.open('POST', form.action);
    xhr.upload.onprogress = (ev) => {
      if (ev.lengthComputable) setPersen(Math.min(99, Math.round((ev.loaded / ev.total) * 100)));
    };
    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 400 && xhr.responseURL) {
        window.location.assign(xhr.responseURL);
        return;
      }
      setSedang(false);
      setGalat(`Gagal mengunggah (kode ${xhr.status}). Coba lagi.`);
    };
    xhr.onerror = () => {
      setSedang(false);
      setGalat('Koneksi bermasalah saat mengunggah. Coba lagi.');
    };
    setGalat('');
    setPersen(0);
    setSedang(true);
    xhr.send(data);
  }

  const mati = sedang || nonaktif;

  return (
    <form ref={acuan} action={aksi} method="post" encType="multipart/form-data" style={gaya} onSubmit={kirim}>
      {children}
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
              Mengunggah… {persen}%
            </>
          ) : (
            label
          )}
        </button>
        {catatan}
      </div>
      {sedang ? (
        <p role="status" style={{ fontSize: 12, color: '#55617A', margin: '2px 0 0' }}>
          Mengunggah berkas… {persen}%. Jangan tutup halaman ini.
        </p>
      ) : null}
      {galat ? (
        <p role="alert" style={{ fontSize: 12.5, color: '#8A1F1F', background: '#FDECEC', padding: '8px 10px', borderRadius: 8, margin: '2px 0 0' }}>
          {galat}
        </p>
      ) : null}
    </form>
  );
}
