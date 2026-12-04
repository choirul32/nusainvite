'use client';

import { useState } from 'react';

/* Pilih foto lalu kecilkan di browser sebelum dikirim: foto HP 5–10 MB menjadi < 1 MB (maks sisi 1600 px, JPEG).
   Server tetap memeriksa jenis dan ukuran; ini hanya supaya muat di batas body 4,5 MB Vercel. */
export default function FotoInput({ nama = 'foto_baru', maksSisi = 1600, label = 'Foto baru' }: { nama?: string; maksSisi?: number; label?: string }) {
  const [info, setInfo] = useState('');

  async function ubah(e: React.ChangeEvent<HTMLInputElement>) {
    const input = e.currentTarget;
    const f = input.files?.[0];
    if (!f) return setInfo('');
    if (!f.type.startsWith('image/')) return setInfo('Pilih berkas gambar (JPG, PNG, atau WebP).');
    try {
      const bmp = await createImageBitmap(f);
      const skala = Math.min(1, maksSisi / Math.max(bmp.width, bmp.height));
      const c = document.createElement('canvas');
      c.width = Math.max(1, Math.round(bmp.width * skala));
      c.height = Math.max(1, Math.round(bmp.height * skala));
      const ctx = c.getContext('2d');
      if (!ctx) throw new Error('canvas');
      ctx.fillStyle = '#fff'; // PNG transparan jadi latar putih, bukan hitam
      ctx.fillRect(0, 0, c.width, c.height);
      ctx.drawImage(bmp, 0, 0, c.width, c.height);
      const blob = await new Promise<Blob | null>((r) => c.toBlob(r, 'image/jpeg', 0.82));
      if (!blob) throw new Error('blob');
      const baru = new File([blob], `${f.name.replace(/\.[^.]+$/, '') || 'foto'}.jpg`, { type: 'image/jpeg' });
      const dt = new DataTransfer();
      dt.items.add(baru);
      input.files = dt.files;
      setInfo(`${(f.size / 1e6).toFixed(1)} MB → ${(baru.size / 1e6).toFixed(2)} MB (dikecilkan otomatis)`);
    } catch {
      setInfo(f.size > 3_500_000 ? 'Foto terlalu besar dan tidak bisa dikecilkan otomatis. Kecilkan dulu (maks 3,5 MB).' : 'Foto dikirim apa adanya.');
    }
  }

  return (
    <>
      <input type="file" name={nama} accept="image/jpeg,image/png,image/webp" onChange={ubah} style={{ fontSize: 12, width: '100%' }} aria-label={label} />
      {info && <div className="nx-field-help" role="status">{info}</div>}
    </>
  );
}
