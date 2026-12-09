import type { Db } from './db';
import { keCsv } from './csv.ts';
import { tautanNama, tautanTamu } from './tautan-tamu.ts';
import { kirimPesan, kirimDokumen, pecahPesan } from './telegram-api.ts';

export type LinkTamu = { nama: string; kuota: number; link: string; linkAman: string };

export async function daftarLinkTamu(db: Db, projectId: number, appUrl: string): Promise<LinkTamu[]> {
  const dasar = appUrl.replace(/\/+$/, '');
  const baris = await db.query<{ nama: string; kuota: number; token: string; slug: string | null }>(
    `select g.nama, g.kuota, g.token, p.slug
       from guests g join projects p on p.id = g.project_id
      where g.project_id = $1 and g.dihapus_pada is null
      order by g.nama, g.id`,
    [projectId],
  );
  return baris.map((b) => {
    const aman = tautanTamu(dasar, b.slug, b.token);
    return { nama: b.nama, kuota: Number(b.kuota), link: tautanNama(dasar, b.slug, b.nama) ?? aman, linkAman: aman };
  });
}

/* Pesan teks polos (tanpa parse_mode), tiap pesan <= 4000 karakter, tidak memotong baris. */
export function teksLinkTamu(rows: LinkTamu[]): string[] {
  const batas = 4000;
  const judul = `Link undangan tamu (${rows.length})`;
  const pesan: string[] = [];
  let kini = judul;
  for (const r of rows) {
    const baris = `${r.nama} — ${r.link}`;
    if (kini.length + 1 + baris.length > batas) { pesan.push(kini); kini = baris; }
    else kini += '\n' + baris;
  }
  pesan.push(kini);
  return pesan.flatMap((p) => pecahPesan(p, batas));
}

export function csvLinkTamu(rows: LinkTamu[]): string {
  return keCsv([
    ['nama', 'kuota', 'link', 'link_aman'],
    ...rows.map((r) => [r.nama, r.kuota, r.link, r.linkAman]),
  ]);
}

export async function kirimLinkTamu(
  d: { db: Db; botToken: string; appUrl: string; fetchImpl?: typeof fetch },
  projectId: number,
): Promise<void> {
  const rows = await daftarLinkTamu(d.db, projectId, d.appUrl);
  const klien = await d.db.query<{ tg_id: string }>(
    `select tg_id::text from members where project_id = $1 and peran in ('klien','pemilik')`, [projectId],
  );
  const opsi = { fetchImpl: d.fetchImpl };
  for (const k of klien) {
    const chat = Number(k.tg_id);
    for (const t of teksLinkTamu(rows)) await kirimPesan(d.botToken, { chat_id: chat, text: t }, opsi);
    if (rows.length) {
      await kirimDokumen(d.botToken, { chat_id: chat, namaBerkas: 'link-tamu.csv', isi: csvLinkTamu(rows), caption: 'Daftar link tamu (CSV)' }, opsi);
    }
  }
}
