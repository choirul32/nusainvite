'use client';

import { useState } from 'react';

/* Pilih foto lalu kecilkan di browser sebelum dikirim. Wajib untuk dashboard v2:
   Server Action dibatasi 1 MB, jadi berkas mentah dari HP (5–10 MB) tidak akan pernah sampai.
   Foto dikecilkan ke maksimal 1600 px sisi terpanjang, JPEG kualitas 0,82 (biasanya < 800 KB). */
export default function FotoKecil({
  nama,
  label,
  maksSisi = 1600,
  maksByte = 900_000,
}: {
  nama: string;
  label: string;
  maksSisi?: number;
  maksByte?: number;
}) {
  const [info, setInfo] = useState('');

  async function ubah(e: React.ChangeEvent<HTMLInputElement>) {
    const input = e.currentTarget;
    const f = input.files?.[0];
    if (!f) return setInfo('');
    if (!f.type.startsWith('image/')) return setInfo('Pilih berkas gambar (JPG, PNG, atau WebP).');
    setInfo('Menyiapkan foto…');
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
      const blob = await new Promise<Blob | null>((r) => c.toBlob(r, 'image/jpeg', 0.82));
      if (!blob) throw new Error('blob');
      const baru = new File([blob], `${f.name.replace(/\.[^.]+$/, '') || 'foto'}.jpg`, { type: 'image/jpeg' });
      const dt = new DataTransfer();
      dt.items.add(baru);
      input.files = dt.files;
      setInfo(baru.size > maksByte
        ? `Masih ${(baru.size / 1e6).toFixed(2)} MB setelah dikecilkan. Coba foto lain.`
        : `${(f.size / 1e6).toFixed(1)} MB → ${(baru.size / 1e6).toFixed(2)} MB`);
    } catch {
      setInfo(f.size > 900_000 ? 'Foto tidak bisa dikecilkan dan terlalu besar untuk diunggah.' : 'Foto dikirim apa adanya.');
    }
  }

  return (
    <div>
      <label style={{ display: 'block', fontSize: 12, color: '#55617A', marginBottom: 4 }}>{label}</label>
      <input
        type="file"
        name={nama}
        accept="image/jpeg,image/png,image/webp"
        onChange={ubah}
        style={{ fontSize: 12, width: '100%' }}
      />
      {info ? <div role="status" style={{ fontSize: 11.5, color: '#8B98B0', marginTop: 3 }}>{info}</div> : null}
    </div>
  );
}
