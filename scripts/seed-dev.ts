import crypto from 'node:crypto';
import { getDb } from '../lib/db.ts';

/* Data contoh untuk mencoba tanpa Supabase:
   ALLOW_PGLITE_DEV=1 node scripts/seed-dev.ts */
process.env.ALLOW_PGLITE_DEV ||= '1';

const db = await getDb();
const token = () => crypto.randomBytes(32).toString('base64url');
const t1 = token(), t2 = token();

await db.query(`truncate rsvp, checkins, audit, guests, event_sessions, members, projects restart identity cascade`);

await db.query(
  `insert into projects (id, owner_tg_id, published_config, published_at)
   values (1, 900, $1::jsonb, now())`,
  [JSON.stringify({ nama1: 'Rani', nama2: 'Dimas', batas_rsvp: '2027-02-13T16:59:00Z' })],
);
await db.query(`insert into event_sessions (id, project_id, nama, mulai, lokasi) values
  (1, 1, 'Akad', '2027-02-20T02:00:00Z', 'Masjid Al-Ikhlas'),
  (2, 1, 'Resepsi', '2027-02-20T11:30:00Z', 'Gedung Serbaguna Melati')`);
await db.query(`insert into members (project_id, tg_id, nama, peran) values
  (1, 900, 'Rani', 'pemilik'),
  (1, 901, 'Rio (petugas)', 'petugas')`);
await db.query(`insert into guests (project_id, nama, kategori, kuota, token, qr_token) values
  (1, 'Budi Santoso', 'Keluarga', 2, $1, $2),
  (1, 'Sari Wulandari', 'Teman kantor', 1, $3, $4)`, [t1, token(), t2, token()]);

/* 120 tamu contoh supaya tampilan daftar, filter, dan rekap terasa seperti acara nyata.
   Nama dibangkitkan deterministik (LCG kecil) agar hasil seed bisa diulang. */
const depan = ['Agus', 'Ani', 'Bayu', 'Citra', 'Dewi', 'Eko', 'Fitri', 'Gilang', 'Hana', 'Indra', 'Joko', 'Kartika', 'Lestari', 'Made', 'Nadia', 'Oka', 'Putri', 'Rizky', 'Sinta', 'Taufik', 'Umar', 'Vina', 'Wahyu', 'Yuni', 'Zaki'];
const belakang = ['Pratama', 'Saputra', 'Wijaya', 'Kusuma', 'Hidayat', 'Nugroho', 'Ramadhan', 'Setiawan', 'Maharani', 'Anggraini', 'Firmansyah', 'Halim'];
const kategori = ['Keluarga', 'Teman kantor', 'Sahabat', 'Tetangga', 'Kuliah'];
let benih = 20261202;
const acak = () => ((benih = (benih * 1103515245 + 12345) % 2147483648) / 2147483648);

const tamuBesar: { nama: string; kategori: string; kuota: number; token: string; qr: string }[] = [];
for (let i = 0; i < 118; i++) {
  const nama = `${depan[Math.floor(acak() * depan.length)]} ${belakang[Math.floor(acak() * belakang.length)]}`;
  tamuBesar.push({
    nama,
    kategori: kategori[Math.floor(acak() * kategori.length)],
    kuota: acak() < 0.6 ? 2 : 1,
    token: token(),
    qr: token(),
  });
}
for (const t of tamuBesar) {
  await db.query(
    `insert into guests (project_id, nama, kategori, kuota, token, qr_token) values (1, $1, $2, $3, $4, $5)`,
    [t.nama, t.kategori, t.kuota, t.token, t.qr],
  );
}

/* 60% sudah menjawab (hadir/tidak), 20% di antaranya sudah check-in di Resepsi. */
const semua = await db.query<{ id: string; kuota: number; qr_token: string }>(
  `select id::text, kuota, qr_token from guests where project_id = 1 order by id`,
);
let menjawab = 0;
let checkin = 0;
for (const [i, g] of semua.entries()) {
  if (acak() > 0.6) continue;
  const hadir = acak() < 0.85;
  await db.query(
    `insert into rsvp (guest_id, session_id, status, jumlah_orang) values ($1::bigint, 2, $2, $3)
     on conflict (guest_id, session_id) do nothing`,
    [g.id, hadir ? 'hadir' : 'tidak', hadir ? Math.max(1, Math.min(g.kuota, 2)) : 0],
  );
  menjawab += 1;
  if (hadir && i % 5 === 0) {
    await db.query(
      `insert into checkins (guest_id, session_id, petugas_tg_id) values ($1::bigint, 2, 901)
       on conflict (guest_id, session_id) do nothing`,
      [g.id],
    );
    checkin += 1;
  }
}

// Insert di atas memakai id eksplisit; identity tidak otomatis naik. Sinkronkan agar
// penambahan berikutnya (mis. /tamu di bot) tidak bentrok primary key.
await db.query(`select setval(pg_get_serial_sequence('projects','id'), (select coalesce(max(id),1) from projects))`);
await db.query(`select setval(pg_get_serial_sequence('event_sessions','id'), (select coalesce(max(id),1) from event_sessions))`);
await db.query(`select setval(pg_get_serial_sequence('guests','id'), (select coalesce(max(id),1) from guests))`);

const port = process.env.PORT || 3000;
console.log(`Data contoh siap: ${semua.length} tamu, ${menjawab} sudah menjawab RSVP, ${checkin} check-in di Resepsi.`);
console.log(`Tamu 1 (Budi, kuota 2): http://localhost:${port}/u/${t1}`);
console.log(`Tamu 2 (Sari, kuota 1): http://localhost:${port}/u/${t2}`);
