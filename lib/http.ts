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

export function terlaluSering(detikTunggu: number) {
  return gagal('Terlalu banyak percobaan. Coba lagi sebentar.', 429, {
    headers: { 'retry-after': String(detikTunggu) },
  });
}
