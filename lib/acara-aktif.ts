import type { Db } from './db';
import { statusPersetujuan } from './persetujuan.ts';

/* Ringkasan acara yang masih berjalan untuk tombol "📅 Acara aktif" admin.
   Aktif = belum ada sesi, atau sesi terakhir belum lewat lebih dari 1 hari. */
export type AcaraAktif = { id: number; kode: string | null; nama: string; status: string; tamu: number };

const esc = (s: unknown) => String(s ?? '').replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c] as string));

export async function daftarAcaraAktif(db: Db, batas = 15): Promise<AcaraAktif[]> {
  const rows = await db.query<{ id: string; n1: string | null; n2: string | null; terbit: boolean; kode: string | null; tamu: string }>(
    `select p.id::text,
            p.draft_config->>'nama1' as n1, p.draft_config->>'nama2' as n2,
            p.published_at is not null as terbit,
            (select o.kode from orders o where o.project_id = p.id order by o.dibuat_pada desc limit 1) as kode,
            (select count(*) from guests g where g.project_id = p.id and g.dihapus_pada is null)::text as tamu
       from projects p
      where coalesce((select max(s.mulai) from event_sessions s where s.project_id = p.id), now()) >= now() - interval '1 day'
      order by p.id desc
      limit $1`,
    [batas],
  );
  const hasil: AcaraAktif[] = [];
  for (const r of rows) {
    const id = Number(r.id);
    const s = await statusPersetujuan(db, id);
    const status = s === 'menunggu' ? '👀 pratinjau dikirim'
      : s === 'revisi' ? '✏️ klien minta revisi'
      : r.terbit ? '✉️ terbit'
      : s === 'disetujui' ? '✅ disetujui, siap terbit'
      : s === 'berubah' ? '📝 draft berubah sejak pratinjau'
      : '📝 menyiapkan';
    const nama = [r.n1, r.n2].filter(Boolean).join(' & ') || '(nama belum diisi)';
    hasil.push({ id, kode: r.kode, nama, status, tamu: Number(r.tamu) });
  }
  return hasil;
}

export function teksAcaraAktif(daftar: AcaraAktif[]): string {
  if (daftar.length === 0) return '<b>Acara aktif</b>\n\nBelum ada acara yang berjalan.';
  const baris = daftar.map((a) =>
    `• <b>#${a.id}</b>${a.kode ? ` ${esc(a.kode)}` : ''} · ${esc(a.nama)}\n  ${a.status} · ${a.tamu} tamu`);
  return `<b>Acara aktif (${daftar.length})</b>\n\n${baris.join('\n')}\n\nKetuk tombol untuk membuka acara di dashboard.`;
}

/* Satu tombol per acara. web_app hanya untuk https (syarat Telegram). */
export function tombolAcaraAktif(daftar: AcaraAktif[], appUrl: string) {
  const https = appUrl.startsWith('https://');
  return {
    inline_keyboard: [
      ...daftar.map((a) => {
        const url = `${appUrl}/app/pilih/${a.id}`;
        const text = `#${a.id} ${a.nama}`.slice(0, 60);
        return [https ? { text, web_app: { url } } : { text, url }];
      }),
      [{ text: '« Menu', callback_data: 'nav:baru' }],
    ],
  };
}
