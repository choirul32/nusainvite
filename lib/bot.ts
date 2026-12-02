import type { Db } from './db';
import { cariAnggota } from './anggota.ts';
import { ringkasan } from './dashboard.ts';
import { terbitkan, buatAcara, tambahSesi } from './acara.ts';
import { tambahTamu } from './tamu.ts';

export type Update = {
  update_id: number;
  message?: {
    message_id: number;
    chat: { id: number };
    from?: { id: number; first_name?: string };
    text?: string;
  };
};

export type BotDeps = {
  db: Db;
  appUrl: string;
  botToken: string;
  fetchImpl?: typeof fetch;
};

const esc = (s: unknown) => String(s ?? '').replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c] as string));

async function kirim(deps: BotDeps, chatId: number, text: string, keyboard?: unknown) {
  const f = deps.fetchImpl || fetch;
  await f(`https://api.telegram.org/bot${deps.botToken}/sendMessage`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ chat_id: chatId, text, parse_mode: 'HTML', ...(keyboard ? { reply_markup: keyboard } : {}) }),
  });
}

const BANTUAN = [
  '<b>Perintah Nusainvite</b>',
  '/start — buka dashboard',
  '/rekap — angka RSVP dan check-in',
  '/buat Rani & Dimas — buat acara pertama',
  '/sesi Nama | 2027-02-20 18:30 | Lokasi — tambah sesi',
  '/tamu Nama | kuota — tambah tamu dan dapat link pribadi',
  '/terbit — terbitkan perubahan acara (pemilik)',
  '/bantuan — pesan ini',
].join('\n');

/* Proses satu update. Mengembalikan {dibalas} supaya tes bisa memastikan
   update ganda tidak dibalas dua kali. */
export async function tanganiUpdate(deps: BotDeps, update: Update): Promise<{ dibalas: boolean; alasan?: string }> {
  const pesan = update.message;
  if (!pesan?.text || !pesan.from) return { dibalas: false, alasan: 'bukan pesan teks' };

  // idempotensi: update_id unik; kalau sudah ada, jangan diproses lagi.
  const [baru] = await deps.db.query<{ update_id: string }>(
    `insert into bot_updates (update_id) values ($1) on conflict (update_id) do nothing returning update_id::text`,
    [update.update_id],
  );
  if (!baru) return { dibalas: false, alasan: 'update ganda' };

  const teks = pesan.text.trim();
  if (!teks.startsWith('/')) return { dibalas: false, alasan: 'bukan perintah' };
  const [perintahMentah, ...sisa] = teks.split(/\s+/);
  const perintah = perintahMentah.split('@')[0].toLowerCase();
  const argumen = sisa.join(' ').trim();
  const anggota = await cariAnggota(deps.db, pesan.from.id);

  if (perintah === '/start') {
    const tombol = deps.appUrl.startsWith('https://')
      ? { inline_keyboard: [[{ text: 'Buka dashboard', web_app: { url: `${deps.appUrl}/app` } }]] }
      : undefined;
    if (!anggota) {
      await kirim(deps, pesan.chat.id,
        `Halo! ID Telegram kamu: <code>${pesan.from.id}</code>\n\n` +
        'Minta pemilik acara menambahkan ID ini sebagai pemilik atau petugas, lalu kirim /start lagi.');
      return { dibalas: true };
    }
    await kirim(deps, pesan.chat.id,
      `Halo ${esc(anggota.nama || pesan.from.first_name)}! Kamu masuk sebagai <b>${anggota.peran}</b>.\n\n` +
      (tombol ? 'Ketuk tombol di bawah untuk membuka dashboard.' : `Buka dashboard: ${esc(deps.appUrl)}/app`), tombol);
    return { dibalas: true };
  }

  if (perintah === '/bantuan' || perintah === '/help') {
    await kirim(deps, pesan.chat.id, BANTUAN);
    return { dibalas: true };
  }

  if (!anggota) {
    if (perintah === '/buat') {
      const cocok = argumen.split(/\s*(?:&|dan)\s*/i).filter(Boolean);
      if (cocok.length !== 2) {
        await kirim(deps, pesan.chat.id, 'Format: <code>/buat Rani & Dimas</code>');
        return { dibalas: true };
      }
      const h = await buatAcara(deps.db, { tgId: pesan.from.id, nama: pesan.from.first_name || '', nama1: cocok[0], nama2: cocok[1] });
      await kirim(deps, pesan.chat.id, h.ok
        ? `Acara <b>${esc(cocok[0])} & ${esc(cocok[1])}</b> dibuat. ✅\n\n` +
          'Langkah berikutnya:\n' +
          '1. <code>/sesi Resepsi | 2027-02-20 18:30 | Gedung Melati</code>\n' +
          '2. <code>/tamu Budi Santoso | 2</code>\n' +
          '3. <code>/terbit</code>'
        : `Gagal: ${esc(h.alasan)}`);
      return { dibalas: true };
    }
    await kirim(deps, pesan.chat.id,
      `ID Telegram kamu belum terdaftar.\n\n` +
      `Buat acara: <code>/buat Rani & Dimas</code>\n` +
      `Atau kirim ID ini ke pemilik acara: <code>${pesan.from.id}</code>`);
    return { dibalas: true };
  }

  if (perintah === '/rekap') {
    const r = await ringkasan(deps.db, anggota.projectId);
    const baris = r.sesi.map((s) => `• ${esc(s.nama)}: ${s.hadir} tamu, ${s.orang} orang, ${s.checkin} check-in`).join('\n');
    await kirim(deps, pesan.chat.id,
      `<b>Rekap acara</b>\n` +
      `Diundang ${r.diundang} · Hadir ${r.hadir} · Tidak ${r.tidak} · Belum ${r.belum}\n` +
      `Akan datang ${r.orangHadir} orang · Check-in ${r.sudahCheckin}\n\n${baris || 'Belum ada sesi.'}`);
    return { dibalas: true };
  }

  if (perintah === '/sesi') {
    if (anggota.peran !== 'pemilik') {
      await kirim(deps, pesan.chat.id, 'Hanya pemilik yang bisa menambah sesi.');
      return { dibalas: true };
    }
    const [namaSesi, waktuMentah, lokasi] = argumen.split('|').map((x) => (x || '').trim());
    if (!namaSesi || !waktuMentah) {
      await kirim(deps, pesan.chat.id, 'Format: <code>/sesi Resepsi | 2027-02-20 18:30 | Gedung Melati</code>');
      return { dibalas: true };
    }
    const m = waktuMentah.match(/^(\d{4}-\d{2}-\d{2})[ T](\d{2}:\d{2})$/);
    if (!m) {
      await kirim(deps, pesan.chat.id, 'Waktu harus <code>YYYY-MM-DD HH:mm</code> (WIB).');
      return { dibalas: true };
    }
    const h = await tambahSesi(deps.db, anggota.projectId, {
      nama: namaSesi, mulai: `${m[1]}T${m[2]}:00+07:00`, lokasi: lokasi || '',
    });
    await kirim(deps, pesan.chat.id, h.ok
      ? `Sesi <b>${esc(namaSesi)}</b> ditambahkan: ${esc(waktuMentah)} WIB${lokasi ? ', ' + esc(lokasi) : ''}.`
      : `Gagal: ${esc(h.alasan)}`);
    return { dibalas: true };
  }

  if (perintah === '/terbit') {
    if (anggota.peran !== 'pemilik') {
      await kirim(deps, pesan.chat.id, 'Hanya pemilik yang bisa menerbitkan acara.');
      return { dibalas: true };
    }
    const h = await terbitkan(deps.db, anggota.projectId);
    await kirim(deps, pesan.chat.id, h.ok ? 'Perubahan diterbitkan. Tamu sekarang melihat versi terbaru.' : `Belum bisa diterbitkan: ${esc(h.alasan)}`);
    return { dibalas: true };
  }

  if (perintah === '/tamu') {
    if (anggota.peran !== 'pemilik') {
      await kirim(deps, pesan.chat.id, 'Hanya pemilik yang bisa menambah tamu.');
      return { dibalas: true };
    }
    const [namaMentah, kuotaMentah] = argumen.split('|').map((x) => x.trim());
    if (!namaMentah) {
      await kirim(deps, pesan.chat.id, 'Format: <code>/tamu Budi Santoso | 2</code>');
      return { dibalas: true };
    }
    const h = await tambahTamu(deps.db, anggota.projectId, { nama: namaMentah, kuota: Number(kuotaMentah || 1) });
    if (!h.ok) {
      await kirim(deps, pesan.chat.id, `Gagal: ${esc(h.alasan)}`);
      return { dibalas: true };
    }
    await kirim(deps, pesan.chat.id,
      `Tamu <b>${esc(h.tamu.nama)}</b> ditambahkan.\n` +
      `Link pribadi (kirim ke tamu):\n${deps.appUrl}/u/${h.tamu.token}`);
    return { dibalas: true };
  }

  await kirim(deps, pesan.chat.id, 'Perintah tidak dikenal. Kirim /bantuan.');
  return { dibalas: true };
}
