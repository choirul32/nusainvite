import { execSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

/* Jaga ukuran berkas supaya tidak bengkak (aturan: docs/rules/tokens.md).
   Kode .ts/.tsx/.js/.mjs: peringatan > 250 baris, gagal > 400. CSS: hanya peringatan.
   Dokumen .md aktif: peringatan > 200 baris.
   Pakai: npm run cek:ukuran (juga ikut npm run lint). */

const PERINGATAN = 250;
const BATAS = 400;
const BATAS_DOK = 200;

// Dilewati sama sekali: arsip, aset marketing, hasil build.
const ABAIKAN = [/^docs\/arsip\//, /^extract\//, /^marketing\//, /^release\//, /^public\//, /^scripts\/video\//, /^supabase\/migrations\//];
// Boleh melewati batas. Hapus barisnya setelah berkas dipecah (langkah 3).
const PENGECUALIAN = new Set([
  'checklist.md', // tabel dibaca build-readiness.js; baca per ID lewat grep
  'docs/engineering/rencana-v2.md', // dipindah ke docs/arsip/ di langkah 2
  'app/dasbor/undangan/[id]/page.tsx',
  'app/dasbor/_ui/klien.tsx',
  'app/u/_template/tema-biru.tsx',
  'app/u/_template/jawa.tsx',
]);

const berkas = execSync('git ls-files', { encoding: 'utf8' }).split('\n').filter(Boolean);
const perFolder = new Map<string, number>();
const peringatan: string[] = [];
const gagal: string[] = [];

for (const f of berkas) {
  if (ABAIKAN.some((r) => r.test(f))) continue;
  const kode = /\.(tsx?|m?js|css)$/.test(f);
  const dok = f.endsWith('.md');
  if (!kode && !dok) continue;
  let baris: number;
  try {
    baris = readFileSync(f, 'utf8').split('\n').length;
  } catch {
    continue; // terhapus tapi belum di-commit
  }
  const folder = f.includes('/') ? f.split('/')[0] : '.';
  if (kode) perFolder.set(folder, (perFolder.get(folder) ?? 0) + baris);
  if (PENGECUALIAN.has(f)) continue;
  const css = f.endsWith('.css');
  if (kode && !css && baris > BATAS) gagal.push(`${baris}  ${f}`);
  else if (kode && baris > PERINGATAN) peringatan.push(`${baris}  ${f}`);
  else if (dok && baris > BATAS_DOK) peringatan.push(`${baris}  ${f}  (dokumen)`);
}

console.log('Baris kode per folder: ' + [...perFolder].sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k} ${v}`).join(' · '));
for (const p of peringatan) console.log(`PERINGATAN  ${p}`);
for (const g of gagal) console.log(`GAGAL >${BATAS}  ${g}`);
if (gagal.length) {
  console.log('Pecah berkas di atas (lihat docs/rules/tokens.md).');
  process.exit(1);
}
