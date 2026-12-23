import { ImageResponse } from 'next/og';
import { logoData, WARNA } from './_bersama/logo';

export const size = { width: 64, height: 64 };
export const contentType = 'image/png';

/* Favicon digambar lewat ImageResponse supaya tetap tajam dan ikut berubah
   kalau warna brand berubah. Next menyajikannya di /icon. */
export default function Icon() {
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', background: WARNA.pasir, borderRadius: 14 }}>
        <img src={logoData()} width={48} height={48} alt="" />
      </div>
    ),
    size,
  );
}
