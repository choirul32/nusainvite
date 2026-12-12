import { sesiAdminBaru } from '@/lib/admin-sekarang';
import { panggilBot } from '@/lib/telegram-api';

export const dynamic = 'force-dynamic';

/* Foto bukti transfer untuk kartu di beranda. Bukti tersimpan sebagai file_id Telegram,
   jadi berkasnya diambil lewat getFile lalu dialirkan ke sini; token bot tidak pernah
   sampai ke browser. Hanya untuk sesi admin. */
export async function GET(_req: Request, { params }: { params: Promise<{ kode: string }> }) {
  const s = await sesiAdminBaru();
  if (!s) return new Response('', { status: 401 });
  const token = process.env.TELEGRAM_BOT_TOKEN;
  if (!token) return new Response('', { status: 404 });

  const { kode } = await params;
  const [o] = await s.db.query<{ bukti: string | null }>(
    `select bukti_file_id as bukti from orders where upper(kode) = upper($1)`,
    [decodeURIComponent(kode || '')],
  );
  if (!o?.bukti) return new Response('', { status: 404 });

  const h = (await panggilBot(token, 'getFile', { file_id: o.bukti })) as { ok?: boolean; result?: { file_path?: string } } | null;
  const path = h?.result?.file_path;
  if (!h?.ok || !path) return new Response('', { status: 404 });

  const r = await fetch(`https://api.telegram.org/file/bot${token}/${path}`).catch(() => null);
  if (!r?.ok || !r.body) return new Response('', { status: 502 });
  /* Server berkas Telegram sering mengirim application/octet-stream; foto bot selalu JPEG. */
  const jenis = r.headers.get('content-type') || '';
  return new Response(r.body, {
    headers: {
      'content-type': jenis.startsWith('image/') ? jenis : 'image/jpeg',
      'cache-control': 'private, max-age=600',
    },
  });
}
