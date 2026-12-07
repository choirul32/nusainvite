import QRCode from 'qrcode';
import { getDb, dbSiap } from '@/lib/db';
import { ambilPublik } from '@/lib/undangan-publik';

export const dynamic = 'force-dynamic';

/* QR boarding pass pada rute publik. QR hanya memuat token QR acak, bukan nama atau
   nomor telepon; dibuat server-side dan hanya untuk pemegang tautan personal.
   Token QR dibawa oleh hasil ambilPublik, jadi route ini tidak perlu query kedua. */
export async function GET(_req: Request, { params }: { params: Promise<{ slug: string; token: string }> }) {
  const { slug, token } = await params;
  if (!dbSiap()) return new Response('', { status: 503 });

  const h = await ambilPublik(await getDb(), slug, token).catch(() => null);
  if (!h?.qrToken) return new Response('', { status: 404 });

  const svg = await QRCode.toString(h.qrToken, { type: 'svg', margin: 1, width: 360, errorCorrectionLevel: 'M' });
  return new Response(svg, {
    headers: { 'content-type': 'image/svg+xml', 'cache-control': 'private, no-store' },
  });
}
