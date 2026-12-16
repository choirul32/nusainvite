import { NextResponse } from 'next/server';
import { getDb, dbSiap } from '@/lib/db';
import { slugDariToken } from '@/lib/tautan-tamu';

export const dynamic = 'force-dynamic';

/* Alamat lama /u/<token> tinggal pengalih permanen ke /<slug>/to/<token>.

   Halaman tamu, foto, musik, dan QR versi /u sudah dihapus — satu-satunya rute yang
   merender undangan adalah app/[slug]/to/[token]. Pengalih ini dipertahankan supaya
   tautan yang sudah tersebar di WhatsApp tidak mati. 308 = permanen, jadi penerima
   berikutnya langsung memakai alamat baru. */
export async function GET(req: Request, { params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const url = new URL(req.url);

  const tidakAda = () =>
    new NextResponse('Undangan tidak ditemukan. Minta tautan baru ke pengirim undangan.', {
      status: 404,
      headers: { 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'no-store' },
    });

  if (!/^[A-Za-z0-9_-]{32,64}$/.test(token) || !dbSiap()) return tidakAda();

  const slug = await slugDariToken(await getDb(), token).catch(() => null);
  if (!slug) return tidakAda();

  const q = url.searchParams.toString();
  return NextResponse.redirect(new URL(`/${slug}/to/${token}${q ? `?${q}` : ''}`, url.origin), 308);
}
