import type { Db } from './db';
import { kirimPesan } from './telegram-api.ts';
import { ambilOpsi } from './opsi-notif.ts';
import { tgAdmin } from './admin.ts';

/* Pemberitahuan ke pemilik acara. Tidak pernah menggagalkan alur utama:
   kalau token kosong atau Telegram menolak, cukup dicatat. */

export function tokenBot(): string | null {
  const t = process.env.TELEGRAM_BOT_TOKEN;
  return t && t.includes(':') ? t : null;
}

async function pemilik(db: Db, projectId: string | number): Promise<number | null> {
  const [m] = await db.query<{ tg_id: string }>(
    `select tg_id::text from members where project_id = $1 and peran in ('klien','pemilik') order by id limit 1`,
    [projectId],
  );
  return m ? Number(m.tg_id) : null;
}

export async function beriTahu(
  db: Db,
  projectId: string | number,
  teks: string,
  opsi: { fetchImpl?: typeof fetch } = {},
): Promise<boolean> {
  const token = tokenBot();
  if (!token) return false;
  const opsiNotif = await ambilOpsi(db, projectId);
  if (!opsiNotif.rsvp) return false;
  const tg = await pemilik(db, projectId);
  if (!tg) return false;
  try {
    const r = await kirimPesan(token, { chat_id: tg, text: teks, parse_mode: 'HTML' }, { fetchImpl: opsi.fetchImpl, timeoutMs: 6000 });
    return Boolean((r as { ok?: boolean })?.ok);
  } catch {
    return false;
  }
}

const esc = (s: unknown) => String(s ?? '').replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c] as string));

export function teksRsvpBaru(namaTamu: string, sesi: string, status: 'hadir' | 'tidak', jumlah: number): string {
  return status === 'hadir'
    ? `<b>RSVP baru</b>\n${esc(namaTamu)} hadir di ${esc(sesi)} — ${jumlah} orang.`
    : `<b>RSVP baru</b>\n${esc(namaTamu)} tidak bisa hadir di ${esc(sesi)}.`;
}

export function teksRsvpBerubah(namaTamu: string, sesi: string, status: 'hadir' | 'tidak', jumlah: number): string {
  return status === 'hadir'
    ? `<b>RSVP diubah</b>\n${esc(namaTamu)} sekarang hadir di ${esc(sesi)} — ${jumlah} orang.`
    : `<b>RSVP diubah</b>\n${esc(namaTamu)} sekarang tidak hadir di ${esc(sesi)}.`;
}

export type KonteksRsvp = { nama: string; sesi: string; sudahAda: boolean; jumlahLama: number | null };

/* Tentukan pesan yang dikirim: null bila tidak ada perubahan berarti. */
export function pesanUntukRsvp(
  sebelum: KonteksRsvp,
  hasil: { status: 'hadir' | 'tidak'; jumlah: number },
): string | null {
  if (sebelum.sudahAda && sebelum.jumlahLama === hasil.jumlah && hasil.status === 'hadir') return null;
  return sebelum.sudahAda
    ? teksRsvpBerubah(sebelum.nama, sebelum.sesi, hasil.status, hasil.jumlah)
    : teksRsvpBaru(sebelum.nama, sebelum.sesi, hasil.status, hasil.jumlah);
}

/* ---------- Notifikasi ke admin (fase 3.3) ---------- */

/* Kirim ke semua admin: ADMIN_TG_ID + akun dashboard yang punya tg_id. Tidak pernah melempar;
   mengembalikan jumlah admin yang berhasil menerima. */
export async function beriTahuAdmin(db: Db, teks: string, opsi: { fetchImpl?: typeof fetch } = {}): Promise<number> {
  const token = tokenBot();
  if (!token) return 0;
  const ids = await tgAdmin(db).catch(() => [] as number[]);
  let terkirim = 0;
  for (const id of ids) {
    try {
      const r = await kirimPesan(token, { chat_id: id, text: teks, parse_mode: 'HTML' }, { fetchImpl: opsi.fetchImpl, timeoutMs: 6000 });
      if ((r as { ok?: boolean })?.ok) terkirim++;
    } catch { /* lanjut ke admin berikutnya */ }
  }
  return terkirim;
}

const potong = (s: string, n: number) => (s.length > n ? s.slice(0, n - 1) + '…' : s);

/* Pesan untuk admin saat klien menjawab pratinjau lewat web (/p/<token>).
   Jalur bot punya pesannya sendiri di lib/bot/index.ts. */
export async function teksPersetujuanWeb(
  db: Db,
  projectId: number,
  aksi: { jenis: 'setuju' } | { jenis: 'revisi'; bagian: { bagian: string; catatan: string }[] },
  appUrl = process.env.APP_URL || 'http://localhost:3000',
): Promise<string> {
  const [p] = await db.query<{ nama1: string | null; nama2: string | null; kode: string | null }>(
    `select p.draft_config->>'nama1' as nama1, p.draft_config->>'nama2' as nama2,
            (select o.kode from orders o where o.project_id = p.id order by o.dibuat_pada desc, o.id desc limit 1) as kode
       from projects p where p.id = $1`,
    [projectId],
  ).catch(() => [] as { nama1: string | null; nama2: string | null; kode: string | null }[]);
  const nama = [p?.nama1, p?.nama2].filter(Boolean).join(' & ');
  const label = [p?.kode, nama].filter(Boolean).join(' / ');
  const tautan = `${appUrl.replace(/\/+$/, '')}/dasbor/undangan/${projectId}`;
  const kepala = `acara #${projectId}${label ? ` (${esc(label)})` : ''}`;
  if (aksi.jenis === 'setuju') {
    return `✅ <b>Klien menyetujui pratinjau</b> ${kepala}.\nSiap diterbitkan: ${esc(tautan)}`;
  }
  const baris = aksi.bagian.slice(0, 7).map((b) => `• <b>${esc(b.bagian)}</b>: ${esc(potong(b.catatan, 200))}`);
  return `✏️ <b>Klien meminta revisi</b> ${kepala}:\n${baris.join('\n')}\n${esc(tautan)}`;
}
