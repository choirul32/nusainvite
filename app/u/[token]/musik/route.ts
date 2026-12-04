import { ambilUndangan } from '@/lib/undangan';
import { alirkanBerkas } from '@/lib/storage';
import { getDb, dbSiap } from '@/lib/db';

export const dynamic = 'force-dynamic';

/* Musik latar undangan, hanya untuk pemegang link tamu yang sah. Tautan storage tidak
   pernah dikirim ke browser: berkas dialirkan lewat route ini (mendukung Range). */
export async function GET(req: Request, { params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  if (!/^[A-Za-z0-9_-]{32,64}$/.test(token) || !dbSiap()) return new Response('', { status: 404 });
  const u = await ambilUndangan(await getDb(), token).catch(() => null);
  if (!u?.acara.musikPath) return new Response('', { status: 404 });
  return alirkanBerkas(u.acara.musikPath, req.headers.get('range'));
}
