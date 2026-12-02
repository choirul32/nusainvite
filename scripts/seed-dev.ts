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
await db.query(`insert into members (project_id, tg_id, nama, peran) values (1, 900, 'Rani', 'pemilik')`);
await db.query(`insert into guests (project_id, nama, kategori, kuota, token, qr_token) values
  (1, 'Budi Santoso', 'Keluarga', 2, $1, $2),
  (1, 'Sari Wulandari', 'Teman kantor', 1, $3, $4)`, [t1, token(), t2, token()]);

// Insert di atas memakai id eksplisit; identity tidak otomatis naik. Sinkronkan agar
// penambahan berikutnya (mis. /tamu di bot) tidak bentrok primary key.
await db.query(`select setval(pg_get_serial_sequence('projects','id'), (select coalesce(max(id),1) from projects))`);
await db.query(`select setval(pg_get_serial_sequence('event_sessions','id'), (select coalesce(max(id),1) from event_sessions))`);
await db.query(`select setval(pg_get_serial_sequence('guests','id'), (select coalesce(max(id),1) from guests))`);

const port = process.env.PORT || 3000;
console.log('Data contoh siap.');
console.log(`Tamu 1 (Budi, kuota 2): http://localhost:${port}/u/${t1}`);
console.log(`Tamu 2 (Sari, kuota 1): http://localhost:${port}/u/${t2}`);
