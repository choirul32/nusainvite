import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { getDb } from '../lib/db.ts';
import { eksporCadangan, ringkasCadangan } from '../lib/cadangan.ts';

/* Cadangan harian tanpa pg_dump: seluruh tabel diekspor ke satu berkas JSON.gz.
   Pakai: npm run cadangkan
   Pulihkan: npm run pulihkan -- --berkas=cadangan/2026-12-02-2130.json.gz
*/
const db = await getDb();
const isi = await eksporCadangan(db);
const ringkas = ringkasCadangan(isi);

const dir = path.join(process.cwd(), 'cadangan');
fs.mkdirSync(dir, { recursive: true });
const cap = new Date().toISOString().slice(0, 16).replace(/[:T]/g, '-');
const berkas = path.join(dir, `${cap}.json.gz`);
fs.writeFileSync(berkas, zlib.gzipSync(Buffer.from(JSON.stringify(isi)), { level: 9 }));

const ukuran = fs.statSync(berkas).size;
console.log(`cadangan: ${path.relative(process.cwd(), berkas)} (${(ukuran / 1024).toFixed(1)} KB)`);
console.log(JSON.stringify(ringkas));

// Simpan 14 cadangan terakhir.
const semua = fs.readdirSync(dir).filter((f) => f.endsWith('.json.gz')).sort().reverse();
for (const lama of semua.slice(14)) fs.unlinkSync(path.join(dir, lama));
