import { sesiAdminBebas } from '@/lib/pengelola';
import { cariPesanan } from '@/lib/pesanan';

export const dynamic = 'force-dynamic';

/* Foto bukti transfer untuk beranda admin. Foto tersimpan di Telegram (file_id), jadi
   diambil lewat getFile memakai token bot; token tidak pernah sampai ke browser. */
export async function GET(req: Request) {
  const s = await sesiAdminBebas();
  if (!s) return new Response('tidak diizinkan', { status: 403 });
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const kode = new URL(req.url).searchParams.get('kode') || '';
  if (!token || !/^NI-[A-Z0-9]{5}$/i.test(kode)) return new Response('tidak valid', { status: 400 });

  const o = await cariPesanan(s.db, kode);
  if (!o?.buktiFileId) return new Response('tidak ada bukti', { status: 404 });

  const info = await fetch(`https://api.telegram.org/bot${token}/getFile`, {
    method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ file_id: o.buktiFileId }),
    signal: AbortSignal.timeout(8000),
  }).then((r) => r.json() as Promise<{ ok?: boolean; result?: { file_path?: string } }>).catch(() => null);
  const path = info?.ok ? info.result?.file_path : undefined;
  if (!path) return new Response('bukti tidak bisa diambil dari Telegram', { status: 502 });

  const berkas = await fetch(`https://api.telegram.org/file/bot${token}/${path}`, { signal: AbortSignal.timeout(10000) }).catch(() => null);
  if (!berkas?.ok || !berkas.body) return new Response('bukti tidak bisa diambil dari Telegram', { status: 502 });
  return new Response(berkas.body, {
    headers: {
      'content-type': berkas.headers.get('content-type') || 'image/jpeg',
      'cache-control': 'private, max-age=600',
      'x-content-type-options': 'nosniff',
    },
  });
}
