import { sesiAdminBaru } from '@/lib/admin-sekarang';
import { ambilAcara } from '@/lib/acara';
import { alirkanBerkas } from '@/lib/storage';

export const dynamic = 'force-dynamic';

/* Musik draf untuk pratinjau admin (pasangan /p/<token>/musik milik klien). */
export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const s = await sesiAdminBaru();
  if (!s) return new Response('', { status: 401 });
  const projectId = Number((await params).id);
  if (!Number.isInteger(projectId) || projectId <= 0) return new Response('', { status: 404 });
  const path = (await ambilAcara(s.db, projectId))?.draft.musik_path;
  if (!path) return new Response('', { status: 404 });
  return alirkanBerkas(path, req.headers.get('range'));
}
