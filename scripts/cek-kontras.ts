import { periksaPasangan } from '../lib/kontras.ts';

/* Periksa kontras warna UI terhadap WCAG 2.1 AA.
   Pakai: npm run cek:kontras  (exit 1 bila ada pasangan yang gagal) */

const hasil = periksaPasangan();
for (const h of hasil) {
  const tanda = h.lulus ? 'OK  ' : 'GAGAL';
  console.log(`${tanda} ${h.rasio.toFixed(2).padStart(5)} : 1  (min ${h.minimum})  ${h.nama}  ${h.depan} di ${h.belakang}`);
}
const gagal = hasil.filter((h) => !h.lulus);
console.log(`\n${hasil.length - gagal.length}/${hasil.length} pasangan lulus WCAG AA`);
if (gagal.length) process.exit(1);
