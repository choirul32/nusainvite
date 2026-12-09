import { getDb, dbSiap } from '@/lib/db';
import { ambilPublik } from '@/lib/undangan-publik';
import { alirkanBerkas } from '@/lib/storage';

export const dynamic = 'force-dynamic';

/* Musik undangan umum (tanpa token tamu): /{slug}/musik.
   Tautan pribadi memakai /{slug}/to/{token}/musik (lihat rute di subfolder to). */
export async function GET(req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (!dbSiap()) return new Response('', { status: 404 });
  const h = await ambilPublik(await getDb(), slug, null).catch(() => null);
  if (!h?.props.acara.musikPath) return new Response('', { status: 404 });
  return alirkanBerkas(h.props.acara.musikPath, req.headers.get('range'));
}
