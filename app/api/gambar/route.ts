import { NextRequest } from 'next/server';

/* Proksi gambar galeri: banyak jaringan (WiFi kantor, operator tertentu) memblokir
   atau memperlambat lh3.googleusercontent.com. Dengan diambil dari server sendiri,
   undangan tetap tampil utuh dan foto ikut ter-cache di edge. */

const HOST_DIIZINKAN = new Set(['lh3.googleusercontent.com', 'images.unsplash.com', 'i.imgur.com']);

export async function GET(req: NextRequest) {
  const mentah = req.nextUrl.searchParams.get('u');
  if (!mentah) return new Response('Parameter u wajib', { status: 400 });

  let url: URL;
  try {
    url = new URL(mentah);
  } catch {
    return new Response('URL tidak valid', { status: 400 });
  }
  if (url.protocol !== 'https:' || !HOST_DIIZINKAN.has(url.hostname)) {
    return new Response('Host tidak diizinkan', { status: 403 });
  }

  const r = await fetch(url, {
    headers: { accept: 'image/avif,image/webp,image/*' },
    next: { revalidate: 86_400 },
  }).catch(() => null);

  if (!r || !r.ok) return new Response('Gambar tidak tersedia', { status: 502 });

  const tipe = r.headers.get('content-type') || 'image/jpeg';
  if (!tipe.startsWith('image/')) return new Response('Bukan gambar', { status: 415 });

  return new Response(r.body, {
    headers: {
      'content-type': tipe,
      'cache-control': 'public, max-age=86400, s-maxage=604800, stale-while-revalidate=86400, immutable',
      'x-content-type-options': 'nosniff',
    },
  });
}
