import { getDb, dbSiap } from '@/lib/db';
import { acaraDariTokenPratinjau } from '@/lib/persetujuan';
import { alirkanBerkas } from '@/lib/storage';

export const dynamic = 'force-dynamic';

/* Musik draft untuk halaman pratinjau klien (token pratinjau sebagai bukti akses). */
export async function GET(req: Request, { params }: { params: Promise<{ token: string }> }) {
  if (!dbSiap()) return new Response('', { status: 404 });
  const { token } = await params;
  const a = await acaraDariTokenPratinjau(await getDb(), token).catch(() => null);
  const path = a?.draft.musik_path;
  if (!path) return new Response('', { status: 404 });
  return alirkanBerkas(path, req.headers.get('range'));
}
