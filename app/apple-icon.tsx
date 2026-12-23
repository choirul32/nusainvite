import { ImageResponse } from 'next/og';
import { logoData, WARNA } from './_bersama/logo';

export const size = { width: 180, height: 180 };
export const contentType = 'image/png';

/* Ikon "Tambahkan ke Layar Utama" di iOS (butuh PNG 180x180). */
export default function AppleIcon() {
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', background: WARNA.pasir }}>
        <img src={logoData()} width={126} height={126} alt="" />
      </div>
    ),
    size,
  );
}
