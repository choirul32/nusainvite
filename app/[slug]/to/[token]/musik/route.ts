import { getDb, dbSiap } from '@/lib/db';
import { ambilPublik } from '@/lib/undangan-publik';
import { alirkanBerkas } from '@/lib/storage';

export const dynamic = 'force-dynamic';

/* Musik latar pada rute publik. Berkas hanya dialirkan bila slug + token sah dan
   undangan memakai musik; tautan storage tidak pernah sampai ke browser. */
export async function GET(req: Request, { params }: { params: Promise<{ slug: string; token: string }> }) {
  const { slug, token } = await params;
  if (!dbSiap()) return new Response('', { status: 404 });
  const h = await ambilPublik(await getDb(), slug, token).catch(() => null);
  if (!h?.props.acara.musikPath) return new Response('', { status: 404 });
  return alirkanBerkas(h.props.acara.musikPath, req.headers.get('range'));
}
