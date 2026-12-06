import type { Db } from './db';
import { kirimPesan, teruskanPesan, salinPesan } from './telegram-api.ts';

export type DepsRelay = { db: Db; botToken: string; adminTgId?: number; fetchImpl?: typeof fetch };
export type PesanRelay = { message_id: number; chat: { id: number }; reply_to_message?: { message_id: number } };

const esc = (s: unknown) => String(s ?? '').replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c] as string));

/* Teruskan pesan klien ke admin. Header dan pesan terusan sama-sama dipetakan,
   jadi admin boleh membalas (reply) yang mana saja. */
export async function teruskanKeAdmin(
  deps: DepsRelay,
  pesan: PesanRelay,
  info: { projectId: number | null; kode?: string | null; nama: string },
): Promise<boolean> {
  if (!deps.adminTgId) return false;
  const opsi = { fetchImpl: deps.fetchImpl };
  // projectId null = calon klien yang belum punya acara.
  const asal = info.projectId === null ? 'calon klien' : 'klien';
  const judul = [info.kode ? `<b>${esc(info.kode)}</b>` : info.projectId === null ? '' : `acara #${info.projectId}`, esc(info.nama)]
    .filter(Boolean).join(' · ');
  const header = await kirimPesan(deps.botToken, {
    chat_id: deps.adminTgId,
    text: `📨 Pesan dari ${asal} ${judul}\nBalas (reply) pesan ini untuk menjawab.`,
    parse_mode: 'HTML',
  }, opsi);
  const terusan = await teruskanPesan(deps.botToken, {
    chat_id: deps.adminTgId, from_chat_id: pesan.chat.id, message_id: pesan.message_id,
  }, opsi);
  const ids = [header, terusan].map((h) => h?.result?.message_id).filter((x): x is number => typeof x === 'number');
  for (const mid of ids) {
    await deps.db.query(
      `insert into relay_pesan (admin_msg_id, klien_tg_id, project_id) values ($1, $2, $3)
       on conflict (admin_msg_id) do nothing`,
      [mid, pesan.chat.id, info.projectId],
    );
  }
  return Boolean(header?.ok || terusan?.ok);
}

/* Admin membalas pesan terusan: salin pesan admin ke klien yang dipetakan. */
export async function balasAdmin(deps: DepsRelay, pesan: PesanRelay): Promise<boolean> {
  if (!deps.adminTgId) return false;
  const opsi = { fetchImpl: deps.fetchImpl };
  const rujukan = pesan.reply_to_message?.message_id;
  const [peta] = rujukan === undefined ? [] : await deps.db.query<{ klien_tg_id: string }>(
    `select klien_tg_id::text from relay_pesan where admin_msg_id = $1`, [rujukan],
  );
  if (!peta) {
    await kirimPesan(deps.botToken, {
      chat_id: deps.adminTgId, text: 'Balas (reply) pesan terusan klien supaya bot tahu tujuannya.',
    }, opsi);
    return false;
  }
  const h = await salinPesan(deps.botToken, {
    chat_id: Number(peta.klien_tg_id), from_chat_id: pesan.chat.id, message_id: pesan.message_id,
  }, opsi);
  await kirimPesan(deps.botToken, {
    chat_id: deps.adminTgId,
    text: h?.ok ? 'Terkirim ke klien ✅' : `Gagal mengirim ke klien: ${h?.description || 'tidak ada respons'}`,
  }, opsi);
  return Boolean(h?.ok);
}
