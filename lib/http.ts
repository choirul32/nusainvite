import { NextResponse } from 'next/server';

/* Satu bentuk jawaban untuk semua route JSON:
   sukses  -> { ok: true, ...data }
   gagal   -> { ok: false, alasan: "<pesan Indonesia>", error: "<pesan yang sama>" }
   `error` dipertahankan supaya klien lama (yang membaca `error`) tetap jalan. */
export function gagal(pesan: string, status = 400, tambahan: Record<string, unknown> = {}) {
  return NextResponse.json({ ok: false, alasan: pesan, error: pesan, ...tambahan }, { status });
}

export function berhasil(data: Record<string, unknown> = {}, status = 200) {
  return NextResponse.json({ ok: true, ...data }, { status });
}

/* URL kembali dari Referer same-origin, dengan query tambahan dan hash.
   Dipakai form ucapan/RSVP supaya tautan ?to=nama tidak berubah menjadi tautan token. */
export function urlKembali(req: Request, params: Record<string, string>, hash = ''): URL | null {
  const referer = req.headers.get('referer');
  const host = req.headers.get('host');
  if (!referer || !host) return null;
  try {
    const url = new URL(referer);
    if (url.host !== host) return null;
    for (const [k, v] of Object.entries(params)) url.searchParams.set(k, v);
    url.hash = hash;
    return url;
  } catch {
    return null;
  }
}

export function terlaluSering(detikTunggu: number) {
  return gagal('Terlalu banyak percobaan. Coba lagi sebentar.', 429, {
    headers: { 'retry-after': String(detikTunggu) },
  });
}
