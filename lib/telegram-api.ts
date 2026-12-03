/* Satu pintu untuk panggilan Bot API: timeout, retry 429/5xx, dan pemecahan
   pesan > 4096 karakter (batas Telegram). Dipakai bot dan notifikasi. */

export type OpsiKirim = { timeoutMs?: number; maksPercobaan?: number; fetchImpl?: typeof fetch };

export function pecahPesan(teks: string, batas = 4000): string[] {
  if (teks.length <= batas) return [teks];
  const bagian: string[] = [];
  let sisa = teks;
  while (sisa.length > batas) {
    const potong = sisa.lastIndexOf('\n', batas);
    const ambil = potong > batas * 0.6 ? potong : batas;
    bagian.push(sisa.slice(0, ambil));
    sisa = sisa.slice(ambil).replace(/^\n/, '');
  }
  if (sisa) bagian.push(sisa);
  return bagian;
}

async function panggil(metode: string, isi: Record<string, unknown>, token: string, opsi: OpsiKirim): Promise<{ ok?: boolean } | null> {
  const f = opsi.fetchImpl || fetch;
  const maks = opsi.maksPercobaan ?? 3;
  let terakhir: { ok?: boolean } | null = null;
  for (let i = 0; i < maks; i++) {
    const ctrl = new AbortController();
    const jam = setTimeout(() => ctrl.abort(), opsi.timeoutMs ?? 8000);
    try {
      const r = await f(`https://api.telegram.org/bot${token}/${metode}`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(isi),
        signal: ctrl.signal,
      });
      const data = (await r.json().catch(() => ({}))) as { ok?: boolean; parameters?: { retry_after?: number } };
      if (data?.ok) return data;
      // 429: hormati retry_after, jangan mengulang terlalu cepat.
      if (r.status === 429) {
        const tunggu = Math.min(Number(data.parameters?.retry_after ?? 1), 30) * 1000;
        await new Promise((t) => setTimeout(t, tunggu));
        terakhir = data;
        continue;
      }
      if (r.status >= 500) { terakhir = data; await new Promise((t) => setTimeout(t, 500 * (i + 1))); continue; }
      return data;
    } catch (e) {
      terakhir = null;
      await new Promise((t) => setTimeout(t, 500 * (i + 1)));
    } finally {
      clearTimeout(jam);
    }
  }
  return terakhir;
}

/* Wajib dipanggil setelah callback_query, agar tombol tidak berputar terus. */
export async function jawabCallback(
  token: string,
  callbackId: string,
  isi: { text?: string; show_alert?: boolean } = {},
  opsi: OpsiKirim = {},
): Promise<void> {
  await panggil('answerCallbackQuery', { callback_query_id: callbackId, ...isi }, token, opsi).catch(() => null);
}

/* Tukar isi pesan menu tanpa menambah balon baru (navigasi submenu). */
export async function editPesan(
  token: string,
  chatId: number,
  messageId: number,
  teks: string,
  replyMarkup?: unknown,
  opsi: OpsiKirim = {},
): Promise<'ok' | 'sama' | 'gagal'> {
  if (!messageId) return 'gagal';
  const f = opsi.fetchImpl || fetch;
  try {
    const r = await f(`https://api.telegram.org/bot${token}/editMessageText`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        chat_id: chatId,
        message_id: messageId,
        text: teks,
        parse_mode: 'HTML',
        disable_web_page_preview: true,
        reply_markup: replyMarkup,
      }),
    });
    const d = (await r.json().catch(() => ({}))) as { ok?: boolean; description?: string };
    if (d.ok) return 'ok';
    if (/not modified/i.test(d.description || '')) return 'sama';
    return 'gagal';
  } catch {
    return 'gagal';
  }
}

export async function kirimPesan(
  token: string,
  isi: { chat_id: number | string; text: string; parse_mode?: string; reply_markup?: unknown },
  opsi: OpsiKirim = {},
): Promise<{ ok?: boolean } | null> {
  let hasil: { ok?: boolean } | null = null;
  for (const potong of pecahPesan(isi.text)) {
    hasil = await panggil('sendMessage', { ...isi, text: potong }, token, opsi);
  }
  return hasil;
}
