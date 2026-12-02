import QRCode from 'qrcode';
import { ambilUndangan } from '@/lib/undangan';
import { getDb, dbSiap } from '@/lib/db';

export const dynamic = 'force-dynamic';

/* QR hanya memuat token QR acak, bukan nama atau nomor telepon. */
export async function GET(_req: Request, { params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  if (!dbSiap()) return new Response('', { status: 503 });
  const u = await ambilUndangan(await getDb(), token);
  if (!u || !u.guest.qrToken) return new Response('', { status: 404 });

  const svg = await QRCode.toString(u.guest.qrToken, { type: 'svg', margin: 1, width: 360, errorCorrectionLevel: 'M' });
  return new Response(svg, {
    headers: { 'content-type': 'image/svg+xml', 'cache-control': 'private, no-store' },
  });
}
