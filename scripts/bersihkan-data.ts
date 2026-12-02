import { getDb } from '../lib/db.ts';
import { bersihkanData } from '../lib/retensi.ts';

/* Pembersihan data lama sesuai kebijakan retensi.
   Tanpa argumen: mode hitung saja (dry run), tidak menghapus apa pun.
   Dengan --terapkan: benar-benar menghapus.
   Umur bisa diubah: --tamu=12 --audit=24 (bulan).

   Contoh:
     npm run bersihkan                 # lihat berapa yang akan dihapus
     npm run bersihkan -- --terapkan   # jalankan penghapusan
*/
const arg = process.argv.slice(2);
const angka = (nama: string, bawaan: number) => {
  const ketemu = arg.find((a) => a.startsWith(`--${nama}=`));
  const nilai = ketemu ? Number(ketemu.split('=')[1]) : bawaan;
  return Number.isFinite(nilai) && nilai > 0 ? nilai : bawaan;
};

const db = await getDb();
const hasil = await bersihkanData(db, {
  terapkan: arg.includes('--terapkan'),
  umurBulanTamu: angka('tamu', 12),
  umurBulanAudit: angka('audit', 24),
});

console.log(JSON.stringify(hasil, null, 2));
if (!hasil.terapkan) console.log('Mode hitung saja. Tambahkan --terapkan untuk benar-benar menghapus.');
