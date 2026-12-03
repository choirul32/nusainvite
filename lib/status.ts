import fs from 'node:fs';
import path from 'node:path';

/* Ringkasan cadangan terakhir untuk halaman status (tanpa membuka isi berkas). */

export type InfoCadangan = { berkas: string; ukuran: string; waktu: string } | null;

export function daftarCadangan(dir = path.join(process.cwd(), 'cadangan')): InfoCadangan {
  try {
    const semua = fs.readdirSync(/*turbopackIgnore: true*/ dir)
      .filter((f) => f.endsWith('.json.gz') || f.endsWith('.sql.gz'))
      .map((f) => ({ f, t: fs.statSync(path.join(/*turbopackIgnore: true*/ dir, f)).mtimeMs }))
      .sort((a, b) => b.t - a.t);
    if (semua.length === 0) return null;
    const { f, t } = semua[0];
    const byte = fs.statSync(path.join(/*turbopackIgnore: true*/ dir, f)).size;
    const ukuran = byte > 1024 * 1024 ? `${(byte / 1048576).toFixed(1)} MB` : `${(byte / 1024).toFixed(0)} KB`;
    return { berkas: f, ukuran, waktu: new Date(t).toISOString() };
  } catch {
    return null;
  }
}
