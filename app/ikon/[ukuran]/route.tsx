import { ImageResponse } from 'next/og';

export const contentType = 'image/png';

const UKURAN = [192, 512];

/* Ikon PWA ukuran 192 dan 512, dipakai manifest. */
export async function GET(_req: Request, { params }: { params: Promise<{ ukuran: string }> }) {
  const { ukuran } = await params;
  const n = Number(ukuran);
  if (!UKURAN.includes(n)) return new Response('ukuran tidak dikenal', { status: 404 });

  const bingkai = Math.round(n * 0.66);
  const tinggi = Math.round(n * 0.47);
  const garis = Math.max(2, Math.round(n * 0.033));
  const bar = Math.round(n * 0.22);

  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#14233B' }}>
        <div style={{ width: bingkai, height: tinggi, border: `${garis}px solid #F2A93B`, borderRadius: Math.round(n * 0.09), display: 'flex', justifyContent: 'space-between', padding: '0 14px', alignItems: 'center' }}>
          <div style={{ width: garis, height: bar, background: '#F2A93B' }} />
          <div style={{ width: garis, height: bar, background: '#F2A93B' }} />
          <div style={{ width: garis, height: bar, background: '#F2A93B' }} />
        </div>
      </div>
    ),
    { width: n, height: n },
  );
}
