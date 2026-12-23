import { ImageResponse } from 'next/og';
import { logoData, WARNA } from '../../_bersama/logo';

export const contentType = 'image/png';

const UKURAN = [192, 512];

/* Ikon PWA ukuran 192 dan 512, dipakai manifest. */
export async function GET(_req: Request, { params }: { params: Promise<{ ukuran: string }> }) {
  const { ukuran } = await params;
  const n = Number(ukuran);
  if (!UKURAN.includes(n)) return new Response('ukuran tidak dikenal', { status: 404 });

  const lambang = Math.round(n * 0.64);

  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', background: WARNA.pasir }}>
        <img src={logoData()} width={lambang} height={lambang} alt="" />
      </div>
    ),
    { width: n, height: n },
  );
}
