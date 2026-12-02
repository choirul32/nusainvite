import { ImageResponse } from 'next/og';

export const size = { width: 180, height: 180 };
export const contentType = 'image/png';

/* Ikon "Tambahkan ke Layar Utama" di iOS (butuh PNG 180x180). */
export default function AppleIcon() {
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#14233B' }}>
        <div style={{ width: 120, height: 84, border: '8px solid #F2A93B', borderRadius: 16, display: 'flex', justifyContent: 'space-between', padding: '0 10px', alignItems: 'center' }}>
          <div style={{ width: 6, height: 40, background: '#F2A93B' }} />
          <div style={{ width: 6, height: 40, background: '#F2A93B' }} />
          <div style={{ width: 6, height: 40, background: '#F2A93B' }} />
        </div>
      </div>
    ),
    size,
  );
}
