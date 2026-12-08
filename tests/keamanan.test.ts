import test from 'node:test';
import assert from 'node:assert/strict';
import { PHASE_DEVELOPMENT_SERVER, PHASE_PRODUCTION_BUILD } from 'next/constants.js';
import konfigurasi from '../next.config.ts';
import { periksaKepala, ambilKepala, type Kepala } from '../lib/keamanan.ts';

/* `next dev` butuh 'unsafe-eval' untuk React mode pengembangan, sedangkan produksi
   tidak. Karena itu konfigurasi diekspor sebagai fungsi phase: yang diuji di sini
   adalah versi PRODUKSI, supaya pengecualian pengembangan tidak pernah ikut terkirim. */
const produksi = konfigurasi(PHASE_PRODUCTION_BUILD);

async function kepala(): Promise<Kepala[]> {
  const rows = await produksi.headers!();
  return rows as unknown as Kepala[];
}

test('konfigurasi keamanan nyata lolos semua pemeriksaan', async () => {
  const temuan = periksaKepala(await kepala());
  const penting = temuan.filter((t) => t.tingkat === 'error');
  assert.deepEqual(penting, [], `temuan: ${JSON.stringify(temuan)}`);
});

test('kepala penting memang ada di konfigurasi', async () => {
  const rows = await kepala();
  assert.match(ambilKepala(rows, '/:path*', 'content-security-policy') || '', /frame-ancestors 'none'/);
  assert.equal(ambilKepala(rows, '/:path*', 'x-frame-options'), 'DENY');
  assert.equal(ambilKepala(rows, '/:path*', 'x-content-type-options'), 'nosniff');
  assert.match(ambilKepala(rows, '/u/:path*', 'cache-control') || '', /private, no-store/);
  assert.match(ambilKepala(rows, '/s/:path*', 'cache-control') || '', /private, no-store/);
});

test('CSP produksi tetap tanpa unsafe-eval; hanya pengembangan yang dikecualikan', async () => {
  const cspProduksi = ambilKepala(await kepala(), '/:path*', 'content-security-policy') || '';
  assert.ok(!/unsafe-eval/.test(cspProduksi), `produksi tidak boleh punya unsafe-eval: ${cspProduksi}`);

  const dev = await konfigurasi(PHASE_DEVELOPMENT_SERVER).headers!();
  const cspDev = ambilKepala(dev as unknown as Kepala[], '/:path*', 'content-security-policy') || '';
  assert.match(cspDev, /unsafe-eval/);
  /* Pengecualian eval tidak boleh melemahkan aturan lain di pengembangan. */
  assert.match(cspDev, /frame-ancestors 'none'/);
});

test('pemeriksa menangkap CSP longgar', () => {
  const longgar = periksaKepala([{ source: '/:path*', headers: [
    { key: 'Content-Security-Policy', value: "default-src 'self'; script-src 'unsafe-eval'" },
    { key: 'X-Frame-Options', value: 'ALLOW' },
  ] }]);
  assert.ok(longgar.some((t) => /unsafe-eval/.test(t.pesan)));
  assert.ok(longgar.some((t) => /X-Frame-Options/.test(t.pesan)));
  assert.ok(longgar.some((t) => /frame-ancestors/.test(t.pesan)));
});
