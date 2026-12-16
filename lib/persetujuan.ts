import { createHash, randomBytes } from 'node:crypto';
import { bacaJson, type Db } from './db.ts';
import { ambilAcara, type Acara } from './acara.ts';
import { kirimPesan } from './telegram-api.ts';

/* Persetujuan klien atas pratinjau. Yang diterbitkan harus persis versi yang disetujui:
   hash dihitung dari draft + sesi, jadi perubahan apa pun membatalkan persetujuan. */

export type StatusPersetujuan = 'belum' | 'menunggu' | 'revisi' | 'disetujui' | 'berubah';
export type HasilPersetujuan = { ok: true; projectId?: number } | { ok: false; alasan: string };

/* JSON dengan kunci diurutkan rekursif, supaya hash tidak bergantung urutan kunci jsonb. */
function stabil(v: unknown): unknown {
  if (Array.isArray(v)) return v.map(stabil);
  if (v && typeof v === 'object') {
    return Object.fromEntries(Object.keys(v as object).sort().map((k) => [k, stabil((v as Record<string, unknown>)[k])]));
  }
  return v;
}

export async function hashDraft(db: Db, projectId: number): Promise<string | null> {
  const [p] = await db.query<{ draft_config: unknown }>(`select draft_config from projects where id = $1`, [projectId]);
  if (!p) return null;
  const sesi = await db.query<{ id: string; nama: string; mulai: string; lokasi: string }>(
    `select id::text, nama, mulai::text, lokasi from event_sessions where project_id = $1 order by mulai, id`,
    [projectId],
  );
  const draft = bacaJson<Record<string, unknown>>(p.draft_config) ?? {};
  const isi = JSON.stringify(stabil({ d: draft, s: sesi.map((x) => ({ id: x.id, nama: x.nama, mulai: x.mulai, lokasi: x.lokasi })) }));
  return createHash('sha256').update(isi).digest('hex');
}

/* Umur tautan pratinjau. Klien boleh menyimpan tautannya, tapi tidak selamanya:
   setelah 14 hari admin harus mengirim ulang (token baru) supaya akses tetap terkendali. */
export const UMUR_PRATINJAU_HARI = 14;

export async function pastikanTokenPratinjau(db: Db, projectId: number): Promise<string> {
  const baru = randomBytes(32).toString('base64url');
  const [u] = await db.query<{ pratinjau_token: string }>(
    `update projects set pratinjau_token = $2, pratinjau_token_dibuat = now()
      where id = $1 and pratinjau_token is null returning pratinjau_token`,
    [projectId, baru],
  );
  if (u) return u.pratinjau_token;
  const [p] = await db.query<{ pratinjau_token: string | null }>(`select pratinjau_token from projects where id = $1`, [projectId]);
  if (!p?.pratinjau_token) throw new Error('acara tidak ditemukan');
  return p.pratinjau_token;
}

/* Kirim ulang pratinjau = token baru. Tautan lama langsung mati, jadi tautan yang
   pernah bocor tidak bisa dipakai lagi setelah admin mengirim ulang. */
export async function putarTokenPratinjau(db: Db, projectId: number): Promise<string> {
  const baru = randomBytes(32).toString('base64url');
  const [u] = await db.query<{ pratinjau_token: string }>(
    `update projects set pratinjau_token = $2, pratinjau_token_dibuat = now()
      where id = $1 returning pratinjau_token`,
    [projectId, baru],
  );
  if (!u) throw new Error('acara tidak ditemukan');
  return u.pratinjau_token;
}

/* Token sah = polanya benar, milik sebuah acara, dan belum lewat 14 hari. */
const SARING_TOKEN = `pratinjau_token = $1
  and (pratinjau_token_dibuat is null or pratinjau_token_dibuat > now() - interval '${UMUR_PRATINJAU_HARI} days')`;

export async function acaraDariTokenPratinjau(db: Db, token: string): Promise<Acara | null> {
  if (!/^[A-Za-z0-9_-]{32,64}$/.test(token || '')) return null;
  const [p] = await db.query<{ id: string }>(`select id::text from projects where ${SARING_TOKEN}`, [token]);
  if (!p) return null;
  return ambilAcara(db, Number(p.id));
}

type BarisStatus = {
  pratinjau_hash: string | null; setuju_hash: string | null;
  dikirim: string | null; revisi_lebih_baru: boolean | null;
};
const ambilStatus = async (db: Db, projectId: number) => (await db.query<BarisStatus>(
  `select pratinjau_hash, setuju_hash, pratinjau_dikirim_pada::text as dikirim,
          (revisi_pada is not null and pratinjau_dikirim_pada is not null and revisi_pada > pratinjau_dikirim_pada) as revisi_lebih_baru
     from projects where id = $1`,
  [projectId],
))[0];

export async function statusPersetujuan(db: Db, projectId: number): Promise<StatusPersetujuan> {
  const p = await ambilStatus(db, projectId);
  if (!p) return 'belum';
  const kini = await hashDraft(db, projectId);
  if (p.setuju_hash && p.setuju_hash === kini) return 'disetujui';
  if (!p.dikirim) return 'belum';
  if (p.revisi_lebih_baru) return 'revisi';
  if (p.pratinjau_hash === kini) return 'menunggu';
  return 'berubah';
}

export async function bolehTerbit(db: Db, projectId: number): Promise<boolean> {
  const p = await ambilStatus(db, projectId);
  const kini = await hashDraft(db, projectId);
  return !!p?.setuju_hash && p.setuju_hash === kini;
}

async function adalahKlien(db: Db, projectId: number, tgId: number): Promise<boolean> {
  const r = await db.query(
    `select 1 from members where project_id = $1 and tg_id = $2 and peran in ('klien','pemilik')`,
    [projectId, tgId],
  );
  return r.length > 0;
}

/* Inti persetujuan, dipakai dua pintu masuk: tombol Telegram (tgId) dan tautan pratinjau (token).
   Aturan yang WAJIB sama di keduanya ada di sini: pratinjau harus sudah dikirim, hash harus
   cocok, belum ada revisi yang lebih baru, dan draft tidak berubah sejak pratinjau dikirim.
   `oleh` hanya catatan audit; `setuju_oleh` di projects menandai jalur mana yang dipakai. */
async function setujuiInti(
  db: Db,
  a: { projectId: number; hashAwal: string; oleh: string; auditAktor: number },
): Promise<HasilPersetujuan> {
  const p = await ambilStatus(db, a.projectId);
  if (!p?.pratinjau_hash || !p.dikirim) return { ok: false, alasan: 'Belum ada pratinjau yang dikirim.' };
  if (!a.hashAwal || a.hashAwal.length < 16 || p.pratinjau_hash.slice(0, 16) !== a.hashAwal.slice(0, 16)) {
    return { ok: false, alasan: 'Pratinjau ini sudah tidak berlaku. Tunggu pratinjau baru dari admin.' };
  }
  if (p.revisi_lebih_baru) return { ok: false, alasan: 'Kamu sudah meminta revisi. Tunggu pratinjau baru dari admin.' };
  if ((await hashDraft(db, a.projectId)) !== p.pratinjau_hash) {
    return { ok: false, alasan: 'Pratinjau sudah berubah, tunggu pratinjau baru dari admin.' };
  }
  await db.query(
    `update projects set setuju_hash = $2, setuju_pada = now(), setuju_oleh = $3 where id = $1`,
    [a.projectId, p.pratinjau_hash, a.oleh],
  );
  await db.query(
    `insert into audit (project_id, aksi, entitas, entitas_id, aktor_tg_id) values ($1::bigint, 'acara.setuju', 'projects', $1::text, $2)`,
    [a.projectId, a.auditAktor],
  );
  return { ok: true };
}

export async function setujui(db: Db, a: { projectId: number; tgId: number; hashAwal: string }): Promise<HasilPersetujuan> {
  if (!(await adalahKlien(db, a.projectId, a.tgId))) return { ok: false, alasan: 'Kamu bukan pemilik acara ini.' };
  return setujuiInti(db, { projectId: a.projectId, hashAwal: a.hashAwal, oleh: 'telegram', auditAktor: a.tgId });
}

/* Setujui lewat tautan pratinjau bertoken (klien TANPA akun, keputusan produk #2).
   Token pratinjau sendiri adalah bukti: hanya klien yang menerima tautan itu yang punya.
   `auditAktor` 0 karena tidak ada identitas Telegram di jalur ini. */
export async function setujuiLewatToken(
  db: Db,
  a: { token: string; hashAwal: string },
): Promise<HasilPersetujuan> {
  if (!/^[A-Za-z0-9_-]{32,64}$/.test(a.token || '')) return { ok: false, alasan: 'Tautan pratinjau tidak sah.' };
  const [p] = await db.query<{ id: string }>(`select id::text from projects where ${SARING_TOKEN}`, [a.token]);
  if (!p) return { ok: false, alasan: 'Tautan pratinjau tidak ditemukan atau sudah kedaluwarsa. Minta admin mengirim ulang.' };
  const h = await setujuiInti(db, { projectId: Number(p.id), hashAwal: a.hashAwal, oleh: 'pratinjau-token', auditAktor: 0 });
  return h.ok ? { ok: true, projectId: Number(p.id) } : h;
}

/* Revisi mencabut persetujuan lama: terbit berikutnya butuh pratinjau dan setuju ulang. */
export async function mintaRevisi(db: Db, a: { projectId: number; tgId: number }): Promise<HasilPersetujuan> {
  if (!(await adalahKlien(db, a.projectId, a.tgId))) return { ok: false, alasan: 'Kamu bukan pemilik acara ini.' };
  return mintaRevisiInti(db, a.projectId, a.tgId);
}

async function mintaRevisiInti(db: Db, projectId: number, auditAktor: number): Promise<HasilPersetujuan> {
  await db.query(`update projects set revisi_pada = now(), setuju_hash = null, setuju_pada = null where id = $1`, [projectId]);
  await db.query(
    `insert into audit (project_id, aksi, entitas, entitas_id, aktor_tg_id) values ($1::bigint, 'acara.revisi', 'projects', $1::text, $2)`,
    [projectId, auditAktor],
  );
  return { ok: true };
}

/* Minta revisi lewat tautan pratinjau. Setiap bagian dicatat terpisah di tabel revisi,
   sehingga admin melihat daftar tugas, bukan satu blok teks. */
export async function mintaRevisiLewatToken(
  db: Db,
  a: { token: string; bagian: { bagian: string; catatan: string }[] },
): Promise<HasilPersetujuan & { jumlah?: number }> {
  if (!/^[A-Za-z0-9_-]{32,64}$/.test(a.token || '')) return { ok: false, alasan: 'Tautan pratinjau tidak sah.' };
  const [p] = await db.query<{ id: string }>(`select id::text from projects where ${SARING_TOKEN}`, [a.token]);
  if (!p) return { ok: false, alasan: 'Tautan pratinjau tidak ditemukan atau sudah kedaluwarsa. Minta admin mengirim ulang.' };

  const { catatRevisi, bagianSah } = await import('./revisi.ts');
  const masuk = a.bagian.filter((x) => bagianSah(x.bagian) && String(x.catatan || '').trim().length >= 3);
  if (masuk.length === 0) return { ok: false, alasan: 'Tulis dulu apa yang perlu diubah.' };

  for (const x of masuk) {
    const h = await catatRevisi(db, p.id, x.bagian as never, x.catatan);
    if (!h.ok) return { ok: false, alasan: h.alasan };
  }
  await mintaRevisiInti(db, Number(p.id), 0);
  return { ok: true, projectId: Number(p.id), jumlah: masuk.length };
}

const esc = (s: string) => s.replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c] as string));

/* Teks + tombol pratinjau; dipakai saat admin mengirim dan saat klien membuka /pratinjau. */
export function isiPratinjau(link: string, projectId: number, hash16: string) {
  return {
    text: `Pratinjau undangan siap 👀\nBuka: ${esc(link)}\n\nPeriksa nama, jadwal, lokasi, dan foto. Kalau sudah benar ketuk <b>Setuju</b>; kalau ada yang perlu diubah ketuk <b>Minta revisi</b>.`,
    reply_markup: {
      inline_keyboard: [
        [{ text: 'Buka pratinjau', url: link }],
        [
          { text: '✅ Setuju', callback_data: `setuju:${projectId}:${hash16}` },
          { text: '✏️ Minta revisi', callback_data: `revisi:${projectId}` },
        ],
      ],
    },
  };
}

export type PratinjauSiap = { token: string; hash16: string };

/* Catat pratinjau sebagai "terkirim" tanpa bergantung pada Telegram: token, hash draft,
   waktu kirim, dan audit. Klien yang menerima tautan lewat WhatsApp baru bisa menyetujui
   bila ini sudah tercatat. `putar` = token baru (kirim ulang), tautan lama langsung mati. */
export async function siapkanPratinjau(
  db: Db,
  projectId: number,
  opsi: { putar?: boolean } = {},
): Promise<({ ok: true } & PratinjauSiap) | { ok: false; alasan: string }> {
  const hash = await hashDraft(db, projectId);
  if (!hash) return { ok: false, alasan: 'acara tidak ditemukan' };
  let token: string;
  try {
    token = await (opsi.putar ? putarTokenPratinjau(db, projectId) : pastikanTokenPratinjau(db, projectId));
  } catch {
    return { ok: false, alasan: 'acara tidak ditemukan' };
  }
  /* Simpan hash sebelum kirim, supaya tombol Setuju yang cepat diketuk sudah punya pembanding. */
  await db.query(
    `update projects set pratinjau_hash = $2, pratinjau_dikirim_pada = now(), revisi_pada = null where id = $1`,
    [projectId, hash],
  );
  await db.query(`insert into audit (project_id, aksi, entitas, entitas_id) values ($1::bigint, 'acara.kirim_pratinjau', 'projects', $1::text)`, [projectId]);
  return { ok: true, token, hash16: hash.slice(0, 16) };
}

export async function adaKlienTelegram(db: Db, projectId: number): Promise<boolean> {
  const r = await db.query(
    `select 1 from members where project_id = $1 and peran in ('klien','pemilik') limit 1`,
    [projectId],
  );
  return r.length > 0;
}

/* Pratinjau selalu dicatat (lewat siapkanPratinjau, kecuali `siap` sudah diberikan pemanggil);
   pesan Telegram hanya bila acara punya klien/pemilik di Telegram. */
export async function kirimPratinjau(
  d: { db: Db; botToken: string; appUrl: string; fetchImpl?: typeof fetch; siap?: PratinjauSiap },
  projectId: number,
): Promise<HasilPersetujuan> {
  let siap = d.siap;
  if (!siap) {
    const h = await siapkanPratinjau(d.db, projectId);
    if (!h.ok) return h;
    siap = h;
  }
  const [k] = await d.db.query<{ tg_id: string }>(
    `select tg_id::text from members where project_id = $1 and peran in ('klien','pemilik') order by id limit 1`,
    [projectId],
  );
  if (!k) return { ok: false, alasan: 'Acara ini belum punya klien di Telegram.' };
  const link = `${d.appUrl}/p/${siap.token}`;
  const r = await kirimPesan(d.botToken, { chat_id: Number(k.tg_id), parse_mode: 'HTML', ...isiPratinjau(link, projectId, siap.hash16) },
    { fetchImpl: d.fetchImpl });
  if (!r?.ok) return { ok: false, alasan: 'Pesan ke klien gagal terkirim lewat Telegram.' };

  return { ok: true };
}
