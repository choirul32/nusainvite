import { getDb } from '../lib/db.ts';
import { hashSandi, sandiCukupKuat } from '../lib/sandi.ts';

/* Tambah atau perbarui admin dashboard (whitelist manual, tidak ada pendaftaran publik).

   npm run admin:tambah -- --email=admin@nusainvite.web.id --nama=Admin --sandi=Rahasia12345

   Memperbarui sandi admin yang sudah ada juga lewat perintah ini. */

const arg = Object.fromEntries(
  process.argv.slice(2).map((a) => {
    const [k, ...v] = a.replace(/^--?/, '').split('=');
    return [k, v.join('=')];
  }),
);

const email = String(arg.email || '').trim().toLowerCase();
const nama = String(arg.nama || '').trim().slice(0, 80);
const sandi = String(arg.sandi || '');

if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
  console.error('Gagal: --email tidak sah. Contoh: --email=admin@nusainvite.web.id');
  process.exit(1);
}
const galat = sandiCukupKuat(sandi);
if (galat) {
  console.error(`Gagal: ${galat}`);
  process.exit(1);
}

const db = await getDb();
const [ada] = await db.query<{ id: string }>(`select id::text from admin_users where lower(email) = $1`, [email]);

const [a] = await db.query<{ id: string }>(
  `insert into admin_users (email, nama, kata_sandi) values ($1, $2, $3)
   on conflict (email) do update set nama = excluded.nama, kata_sandi = excluded.kata_sandi, aktif = true
   returning id::text`,
  [email, nama || email, hashSandi(sandi)],
);

console.log(`Admin ${ada ? 'diperbarui' : 'dibuat'}: ${email} (id ${a.id})`);
console.log('Masuk di /masuk dengan email dan kata sandi tersebut.');

/* PGlite (mode lokal) menahan proses tetap hidup; keluar eksplisit setelah selesai. */
process.exit(0);
