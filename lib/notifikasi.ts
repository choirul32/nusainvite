import type { Db } from './db';
import { kirimPesan } from './telegram-api.ts';
import { ambilOpsi } from './opsi-notif.ts';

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
