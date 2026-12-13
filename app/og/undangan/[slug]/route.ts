import { NextResponse } from 'next/server';

/* Kartu pratinjau = tangkapan layar undangan aslinya (desain + foto klien),
   bukan kartu teks. Diambil lewat layanan screenshot publik karena serverless
   Vercel tidak bisa menjalankan browser sendiri tanpa menambah ~50 MB chromium.

   Alur: WhatsApp meminta /og/undangan/<slug> → kita ambil screenshot 1200×630
   dari halaman undangan → simpan di cache CDN 1 hari. Kalau layanan screenshot
   gagal, redirect ke kartu teks /og supaya pratinjau tidak pernah kosong. */

export const dynamic = 'force-dynamic';

export function GET(req: Request, { params }: { params: Promise<{ slug: string }> }) {
  return (async () => {
    const { slug } = await params;
    if (!/^[a-z0-9-]{1,80}$/i.test(slug)) {
      return NextResponse.redirect(new URL('/og', req.url), 302);
    }

    const src = new URL(req.url);
    const asal = `${src.protocol}//${src.host}`;
    const halaman = `${asal}/${slug}`;

    const layanan = `https://image.thum.io/get/width/1200/crop/630/noanimate/${halaman}`;
    try {
      const r = await fetch(layanan, {
        signal: AbortSignal.timeout(20_000),
        headers: { 'user-agent': 'NusainviteOG/1.0' },
        cache: 'no-store',
      });
      const tipe = r.headers.get('content-type') || '';
      if (r.ok && tipe.startsWith('image/')) {
        const buf = await r.arrayBuffer();
        if (buf.byteLength > 8_000) {
          return new NextResponse(buf, {
            status: 200,
            headers: {
              'content-type': tipe.split(';')[0],
              'cache-control': 'public, max-age=86400, s-maxage=604800, stale-while-revalidate=604800',
            },
          });
        }
      }
    } catch {
      /* jatuh ke kartu teks di bawah */
    }

    return NextResponse.redirect(new URL('/og', req.url), 302);
  })();
}
