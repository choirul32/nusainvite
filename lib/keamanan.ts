/* Pemeriksaan kepala HTTP keamanan (checklist A20.09).
   Dipakai tes agar konfigurasi tidak merosot tanpa disadari. */

export type Kepala = { source: string; headers: { key: string; value: string }[] };
export type Temuan = { tingkat: 'error' | 'warn'; pesan: string };

export function ambilKepala(rows: Kepala[], source: string, key: string): string | null {
  const baris = rows.filter((r) => r.source === source);
  for (const r of baris) {
    const h = r.headers.find((x) => x.key.toLowerCase() === key.toLowerCase());
    if (h) return h.value;
  }
  // ':path*' berlaku untuk semua jalur — anggap sebagai cadangan
  for (const r of rows.filter((x) => x.source === '/:path*')) {
    const h = r.headers.find((x) => x.key.toLowerCase() === key.toLowerCase());
    if (h) return h.value;
  }
  return null;
}

export function periksaKepala(rows: Kepala[]): Temuan[] {
  const t: Temuan[] = [];
  const semua = ambilKepala(rows, '/:path*', 'Content-Security-Policy') || '';

  const csp = (nama: string) => semua.split(';').map((s) => s.trim()).find((s) => s.startsWith(nama + ' ')) || '';

  if (!semua) t.push({ tingkat: 'error', pesan: 'CSP belum dipasang di /:path*' });
  if (semua.includes("'unsafe-eval'")) t.push({ tingkat: 'error', pesan: 'CSP memuat unsafe-eval' });
  if (!/frame-ancestors 'none'/.test(csp('frame-ancestors'))) t.push({ tingkat: 'error', pesan: "CSP harus frame-ancestors 'none'" });
  if (!/default-src 'self'/.test(csp('default-src'))) t.push({ tingkat: 'warn', pesan: "default-src sebaiknya 'self'" });
  if (!/object-src/.test(semua)) t.push({ tingkat: 'warn', pesan: "object-src tidak dibatasi (turunan default-src 'self' masih aman)" });

  if ((ambilKepala(rows, '/:path*', 'X-Frame-Options') || '').toUpperCase() !== 'DENY') {
    t.push({ tingkat: 'error', pesan: 'X-Frame-Options harus DENY' });
  }
  if (!ambilKepala(rows, '/:path*', 'X-Content-Type-Options')) {
    t.push({ tingkat: 'error', pesan: 'X-Content-Type-Options: nosniff belum ada' });
  }
  const hsts = ambilKepala(rows, '/:path*', 'Strict-Transport-Security') || '';
  if (!/max-age=\d{6,}/.test(hsts)) t.push({ tingkat: 'error', pesan: 'HSTS max-age terlalu pendek atau tidak ada' });
  if (!ambilKepala(rows, '/:path*', 'Referrer-Policy')) t.push({ tingkat: 'warn', pesan: 'Referrer-Policy belum diset' });

  /* Halaman tamu berisi tautan personal: jangan pernah di-cache bersama. */
  for (const pola of ['/u/:path*', '/s/:path*']) {
    const cacheTamu = ambilKepala(rows, pola, 'Cache-Control') || '';
    if (!/no-store/.test(cacheTamu)) t.push({ tingkat: 'error', pesan: `${pola} harus Cache-Control private, no-store` });
  }

  return t;
}
