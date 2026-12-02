import fs from 'node:fs';
import zlib from 'node:zlib';
import { getDb } from '../lib/db.ts';
import { pulihkanCadangan, type IsiCadangan } from '../lib/cadangan.ts';

/* Pulihkan cadangan JSON.gz. MENGHAPUS seluruh isi tabel dulu.
   Pakai: npm run pulihkan -- --berkas=cadangan/2026-12-02-2130.json.gz
   Tambahkan --paksa bila benar-benar yakin (wajib). */
const arg = process.argv.slice(2);
const berkas = arg.find((a) => a.startsWith('--berkas='))?.split('=')[1];
if (!berkas) {
  console.error('Pakai: npm run pulihkan -- --berkas=cadangan/<nama>.json.gz --paksa');
  process.exit(1);
}
if (!arg.includes('--paksa')) {
  console.error('Pemulihan menghapus data yang ada. Tambahkan --paksa kalau sudah yakin.');
  process.exit(1);
}

const mentah = fs.readFileSync(berkas);
const isi = JSON.parse((berkas.endsWith('.gz') ? zlib.gunzipSync(mentah) : mentah).toString('utf8')) as IsiCadangan;

const db = await getDb();
const hasil = await pulihkanCadangan(db, isi);
console.log('dipulihkan:', JSON.stringify(hasil));
