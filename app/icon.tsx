import { ImageResponse } from 'next/og';

export const size = { width: 64, height: 64 };
export const contentType = 'image/png';

/* Favicon digambar lewat ImageResponse supaya tetap tajam dan ikut berubah
   kalau warna brand berubah. Next menyajikannya di /icon. */
export default function Icon() {
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#14233B', borderRadius: 14 }}>
        <div style={{ width: 44, height: 30, border: '3px solid #F2A93B', borderRadius: 6, display: 'flex', justifyContent: 'space-between', padding: '0 10px', alignItems: 'center' }}>
          <div style={{ width: 2, height: 14, background: '#F2A93B' }} />
          <div style={{ width: 2, height: 14, background: '#F2A93B' }} />
          <div style={{ width: 2, height: 14, background: '#F2A93B' }} />
        </div>
      </div>
    ),
    size,
  );
}
