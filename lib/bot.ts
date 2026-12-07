import type { BotDeps, Update, Pesan } from './bot/inti.ts';
import {
  ALIAS, perintahDariMenu, jawabCallback, editPesan, panggilBot, kirim, kirimFoto, menuUntuk, GRUP, submenu, judulSubmenu,
  HAPUS_KEYBOARD, ALASAN_TOLAK, T, kb, teksKartu, tombolKartu, daftarAdmin, kirimKartu, ubahKartu, cariPesanan, tolakBukti,
  prosesPesananAdmin, teksStatus, BANTUAN, DIKERJAKAN_ADMIN, KB_DITOLAK, KB_SAMBUTAN, PERINTAH_ADMIN_SAJA, TEKS_DITERUSKAN,
  adaPesananMenunggu, adaPetaRelay, ambilAcara, balasAdmin, esc, kabariKlienLunas, kabariPemesanBatal, keAdmin,
  kirimInstruksiBayar, mintaRevisi, modeKlienAktif, peranBot, pesananAktif, proyekKlien, setujui, simpanBukti,
  simpanPengaturan, sinkronPerintah, sudahLunas, tandaiBatal, tandaiLunas, teksBuktiDiterima, teksBuktiDitolak,
  teksNotif, teruskanKeAdmin, tombolNotif,
} from './bot/inti.ts';
export type { BotDeps, Update } from './bot/inti.ts';
export { peranBot, sinkronPerintah, kabariKlienLunas, kabariPemesanBatal, prosesPesananAdmin } from './bot/inti.ts';
import { perintahSatu } from './bot/perintah-satu.ts';
import { perintahDua } from './bot/perintah-dua.ts';


export async function tanganiUpdate(deps: BotDeps, update: Update): Promise<{ dibalas: boolean; alasan?: string }> {
  let pesan = update.message;
  /* Diisi bila perintah datang dari tombol inline, supaya hasil bisa mengedit balon itu. */
  let dariTombol: { chatId: number; pesanId: number } | null = null;

  /* Tombol inline mengirim callback_query, bukan message: jawab dulu lalu olah
     sebagai perintah biasa (menu:<perintah>). */
  if (!pesan && update.callback_query) {
    const cb = update.callback_query;
    const data = (cb.data || '').trim();
    const chatId = cb.message?.chat?.id ?? cb.from.id;
    await jawabCallback(deps.botToken, cb.id, {}, { fetchImpl: deps.fetchImpl });

    const pesanId = cb.message?.message_id ?? 0;

    /* Tukar isi balon yang sama; kirim baru hanya bila edit ditolak Telegram. */
    const gantiMenu = async (teks: string, kb: unknown) => {
      const hasil = await editPesan(deps.botToken, chatId, pesanId, teks, kb, { fetchImpl: deps.fetchImpl });
      if (hasil === 'gagal') await kirim(deps, chatId, teks, kb);
    };

    /* "« Menu" di bawah balasan: menu sebagai pesan baru, hasil sebelumnya tetap terbaca. */
    if (data === 'nav:baru') {
      await kirim(deps, chatId, '<b>Menu Nusainvite</b>\nPilih salah satu:', 'menu');
      return { dibalas: true };
    }

    if (data === 'nav:utama' || data === 'noop') {
      await gantiMenu('<b>Menu Nusainvite</b>\nPilih kategori:', await menuUntuk(deps, cb.from.id));
      return { dibalas: true };
    }

    if (data.startsWith('nav:')) {
      const grupId = data.slice(4);
      if (GRUP[grupId]) {
        await gantiMenu(`${judulSubmenu(grupId)}\nPilih salah satu:`, submenu(grupId));
        return { dibalas: true };
      }
      await gantiMenu('<b>Menu Nusainvite</b>', await menuUntuk(deps, cb.from.id));
      return { dibalas: true };
    }

    /* Kartu pesanan admin: psn:l (minta konfirmasi lunas), psn:t (pilih alasan tolak),
       psn:L (lunas), psn:r1..r3 (tolak bukti + alasan), psn:T (batalkan pesanan), psn:k (kembali). */
    const mPsn = /^psn:([lLtTk]|r[1-9]):(NI-[A-Z0-9]{5})$/.exec(data);
    if (mPsn) {
      if (deps.adminTgId === undefined || cb.from.id !== deps.adminTgId) return { dibalas: false, alasan: 'bukan admin' };
      const [, aksi, kode] = mPsn;
      const foto = Boolean(cb.message?.photo?.length);
      const opsi = { fetchImpl: deps.fetchImpl };
      const gantiTombol = (kb: unknown) =>
        panggilBot(deps.botToken, 'editMessageReplyMarkup', { chat_id: chatId, message_id: pesanId, reply_markup: kb }, opsi);

      if (aksi === 'l') {
        await gantiTombol({
          inline_keyboard: [[
            { text: `✅ Ya, tandai lunas ${kode}`, callback_data: `psn:L:${kode}` },
            { text: '« Batal', callback_data: `psn:k:${kode}` },
          ]],
        });
        return { dibalas: true };
      }
      if (aksi === 't') {
        // Tolak bukti wajib beralasan; pemesan bisa kirim ulang. Batalkan = pesanan ditutup.
        await gantiTombol({
          inline_keyboard: [
            ...Object.entries(ALASAN_TOLAK).map(([k, a]) => [{ text: `↩️ ${a}`, callback_data: `psn:${k}:${kode}` }]),
            [{ text: `🗑 Batalkan pesanan ${kode}`, callback_data: `psn:T:${kode}` }],
            [{ text: '« Kembali', callback_data: `psn:k:${kode}` }],
          ],
        });
        return { dibalas: true };
      }
      if (ALASAN_TOLAK[aksi]) {
        const alasan = ALASAN_TOLAK[aksi];
        const h = await tolakBukti(deps.db, kode, cb.from.id, alasan);
        const o = await cariPesanan(deps.db, kode);
        const teks = o ? teksKartu(o, h.ok ? `↩️ <b>Bukti ditolak:</b> ${esc(alasan)}. Pemesan diminta kirim ulang.` : `⚠️ ${esc(h.alasan)}`)
          : `⚠️ ${esc(kode)}: pesanan tidak ditemukan`;
        await ubahKartu(deps, chatId, pesanId, foto, teks);
        if (h.ok && h.tgId) await kirim(deps, h.tgId, teksBuktiDitolak(kode, alasan), KB_DITOLAK);
        return { dibalas: true };
      }
      if (aksi === 'k') {
        await gantiTombol(tombolKartu(kode));
        return { dibalas: true };
      }
      if (aksi === 'L') {
        const h = await tandaiLunas(deps.db, kode, cb.from.id);
        const o = await cariPesanan(deps.db, kode);
        const teks = o ? teksKartu(o, h.ok ? '✅ <b>Ditandai lunas.</b> Klien sudah diberi tahu.' : `⚠️ ${esc(h.alasan)}`) : `⚠️ ${esc(kode)}: pesanan tidak ditemukan`;
        await ubahKartu(deps, chatId, pesanId, foto, teks);
        if (h.ok) await kabariKlienLunas(deps, kode, h.klienTgId);
        return { dibalas: true };
      }
      const h = await tandaiBatal(deps.db, kode, cb.from.id);
      const o = await cariPesanan(deps.db, kode);
      const teks = o ? teksKartu(o, h.ok ? '❌ <b>Dibatalkan.</b> Pemesan sudah diberi tahu.' : `⚠️ ${esc(h.alasan)}`) : `⚠️ ${esc(kode)}: pesanan tidak ditemukan`;
      await ubahKartu(deps, chatId, pesanId, foto, teks);
      if (h.ok) await kabariPemesanBatal(deps, kode);
      return { dibalas: true };
    }

    /* Persetujuan pratinjau dari klien: setuju:<pid>:<hash16> atau revisi:<pid>. */
    const mSetuju = /^setuju:(\d+):([0-9a-f]{16})$/.exec(data);
    const mRevisi = /^revisi:(\d+)$/.exec(data);
    if (mSetuju || mRevisi) {
      const pid = Number((mSetuju || mRevisi)![1]);
      const h = mSetuju
        ? await setujui(deps.db, { projectId: pid, tgId: cb.from.id, hashAwal: mSetuju[2] })
        : await mintaRevisi(deps.db, { projectId: pid, tgId: cb.from.id });
      if (!h.ok) {
        await kirim(deps, chatId, esc(h.alasan));
        return { dibalas: true };
      }
      const [pr] = await deps.db.query<{ kode: string | null }>(
        `select (select o.kode from orders o where o.project_id = $1 order by o.dibuat_pada desc limit 1) as kode`, [pid],
      ).catch(() => [] as { kode: string | null }[]);
      const acara = await ambilAcara(deps.db, pid).catch(() => null);
      const label = [pr?.kode, acara ? `${acara.draft.nama1} & ${acara.draft.nama2}` : ''].filter(Boolean).join(' / ');
      if (mSetuju) {
        await kirim(deps, chatId, 'Terima kasih! Undangan akan diterbitkan admin.', 'menu');
        await keAdmin(deps, `Klien menyetujui pratinjau acara #${pid} (${esc(label)}).`);
      } else {
        await kirim(deps, chatId, 'Tulis bagian yang perlu diubah di chat ini.');
        await keAdmin(deps, `Klien meminta revisi pratinjau acara #${pid} (${esc(label)}).`);
      }
      return { dibalas: true };
    }

    if (data.startsWith('menu:')) {
      dariTombol = { chatId, pesanId };
      /* Balon menu dihapus begitu tombolnya dipakai: hasil perintah tampil di balon baru,
         menu lama tidak menumpuk di chat. Pesan teks biasa dihapus; kartu berfoto
         hanya tombolnya yang dilepas supaya gambarnya tidak ikut hilang. */
      const opsiHapus = { fetchImpl: deps.fetchImpl };
      if (cb.message?.photo?.length || cb.message?.caption) {
        await panggilBot(deps.botToken, 'editMessageReplyMarkup', { chat_id: chatId, message_id: pesanId, reply_markup: { inline_keyboard: [] } }, opsiHapus);
      } else {
        await panggilBot(deps.botToken, 'deleteMessage', { chat_id: chatId, message_id: pesanId }, opsiHapus);
      }
      pesan = {
        message_id: cb.message?.message_id ?? 0,
        chat: { id: chatId },
        from: cb.from,
        text: data.slice(5),
      };
    } else {
      return { dibalas: false, alasan: 'callback tidak dikenal' };
    }
  }

  if (!pesan?.from) return { dibalas: false, alasan: 'bukan pesan' };

  // idempotensi: update_id unik; kalau sudah ada, jangan diproses lagi.
  const [baru] = await deps.db.query<{ update_id: string }>(
    `insert into bot_updates (update_id) values ($1) on conflict (update_id) do nothing returning update_id::text`,
    [update.update_id],
  );
  if (!baru) return { dibalas: false, alasan: 'update ganda' };

  /* Relay admin <-> klien. Perintah (teks diawali '/', atau tombol menu) tidak ikut. */
  const teksMentah = (pesan.text || '').trim();
  const adalahPerintah = (perintahDariMenu(teksMentah) ?? teksMentah).startsWith('/');
  const asliAdmin = deps.adminTgId !== undefined && pesan.from.id === deps.adminTgId;
  const modeKlien = asliAdmin && await modeKlienAktif(deps, pesan.from.id);
  if (!adalahPerintah) {
    const balasanRelay = asliAdmin && pesan.reply_to_message
      && (!modeKlien || await adaPetaRelay(deps.db, pesan.reply_to_message.message_id));
    if (balasanRelay) {
      await balasAdmin(deps, pesan);
      return { dibalas: true };
    }
    const fotoBukti = Boolean(pesan.photo?.length) && await adaPesananMenunggu(deps, pesan.from.id);
    const peranPengirim = (!asliAdmin || modeKlien) && !fotoBukti ? await peranBot(deps, pesan.from.id) : null;
    if (peranPengirim === 'tamu') {
      // Calon klien menulis bebas ("halo", "berapa harganya", foto tanpa pesanan): teruskan ke admin.
      const adaIsi = Boolean(pesan.text || pesan.photo?.length || pesan.document || pesan.video || pesan.voice);
      if (adaIsi) {
        // Balasan otomatis paling sering sekali per 30 menit supaya tidak berisik.
        const [baruSaja] = await deps.db.query<{ ada: number }>(
          `select 1 as ada from relay_pesan where klien_tg_id = $1 and dibuat_pada > now() - interval '30 minutes' limit 1`,
          [pesan.from.id],
        );
        const o = await pesananAktif(deps.db, pesan.from.id).catch(() => null);
        const ok = await teruskanKeAdmin(deps, pesan, {
          projectId: null, kode: o && o.status !== 'batal' ? o.kode : null, nama: pesan.from.first_name || String(pesan.from.id),
        });
        if (!ok) {
          await kirim(deps, pesan.chat.id, 'Pesan belum bisa diteruskan ke admin. Coba lagi sebentar lagi.', KB_SAMBUTAN);
        } else if (!baruSaja) {
          await kirim(deps, pesan.chat.id, TEKS_DITERUSKAN, kb([T.contoh, T.paket]));
        }
        return { dibalas: true };
      }
    }
    if (peranPengirim === 'klien') {
      const pid = await proyekKlien(deps, pesan.from.id);
      if (pid !== null && await sudahLunas(deps.db, pid)) {
        const adaIsi = Boolean(pesan.text || pesan.photo?.length || pesan.document || pesan.video || pesan.voice);
        if (adaIsi) {
          const [o] = await deps.db.query<{ kode: string | null }>(
            `select kode from orders where project_id = $1 order by dibuat_pada desc limit 1`, [pid],
          );
          const acara = await ambilAcara(deps.db, pid).catch(() => null);
          const namaAcara = acara?.draft?.nama1 || acara?.draft?.nama2
            ? [acara.draft.nama1, acara.draft.nama2].filter(Boolean).join(' & ') : (pesan.from.first_name || '');
          const ok = await teruskanKeAdmin(deps, pesan, { projectId: pid, kode: o?.kode, nama: namaAcara });
          await kirim(deps, pesan.chat.id, ok
            ? 'Pesan diteruskan ke admin ✅'
            : 'Pesan belum bisa diteruskan ke admin. Coba lagi sebentar lagi.');
          return { dibalas: true };
        }
      }
    }
  }

  // Admin mengatur QRIS / foto paket: foto dengan caption /setbayar atau /setpaket <kode>.
  const caption = (pesan.caption || '').trim();
  if (pesan.photo?.length && asliAdmin && /^\/set(bayar|paket)\b/i.test(caption)) {
    const fileId = pesan.photo[pesan.photo.length - 1].file_id;
    if (/^\/setbayar/i.test(caption)) {
      await simpanPengaturan(deps.db, 'bayar_qris', fileId);
      const teksBaru = caption.replace(/^\/setbayar\s*/i, '').trim();
      if (teksBaru) await simpanPengaturan(deps.db, 'bayar_teks', teksBaru);
      await kirim(deps, pesan.chat.id, 'QRIS disimpan ✅' + (teksBaru ? ' Teks rekening juga diperbarui.' : '') + '\nCek dengan <code>/setbayar</code>.');
      return { dibalas: true };
    }
    const kodeT = caption.split(/\s+/)[1]?.toLowerCase() || '';
    const [t] = await deps.db.query<{ kode: string }>(`update templates set gambar_url = $2 where kode = $1 returning kode`, [kodeT, fileId]);
    await kirim(deps, pesan.chat.id, t ? `Foto paket <b>${esc(t.kode)}</b> disimpan ✅` : 'Format caption: <code>/setpaket kode-paket</code>');
    return { dibalas: true };
  }

  // Bukti transfer berupa foto: simpan ke pesanan yang masih menunggu bayar (dicari lewat tg_id).
  if (pesan.photo?.length) {
    const o = await pesananAktif(deps.db, pesan.from.id);
    if (!o) return { dibalas: false, alasan: 'tidak ada pesanan' };
    if (o.status === 'lunas') {
      await kirim(deps, pesan.chat.id, 'Pesanan kamu sudah lunas ✅');
      return { dibalas: true };
    }
    const h = await simpanBukti(deps.db, o.kode, pesan.photo[pesan.photo.length - 1].file_id);
    await kirim(deps, pesan.chat.id, h.ok ? teksBuktiDiterima(o.kode) : `Gagal menyimpan bukti: ${esc(h.alasan)}`,
      h.ok ? kb([T.tanya, T.menu]) : undefined);
    if (h.ok) {
      const terbaru = await cariPesanan(deps.db, o.kode);
      if (terbaru) for (const id of await daftarAdmin(deps)) await kirimKartu(deps, id, terbaru);
    }
    return { dibalas: true };
  }

  if (!pesan.text) return { dibalas: false, alasan: 'bukan pesan teks' };
  const teks = pesan.text.trim();
  const teksPerintah = perintahDariMenu(teks) ?? teks;
  if (!teksPerintah.startsWith('/')) return { dibalas: false, alasan: 'bukan perintah' };
  const [perintahMentah, ...sisa] = teksPerintah.split(/\s+/);
  let perintahDasar = perintahMentah.split('@')[0].toLowerCase();
  /* Katalog publik memakai deep link /start pesan-<kode> supaya calon klien
     langsung melihat kartu paket yang dia klik di web. */
  if (perintahDasar === '/start' && /^pesan-[a-z0-9-]{2,32}$/.test((sisa[0] || '').toLowerCase())) {
    sisa[0] = (sisa[0] as string).slice(6);
    perintahDasar = '/template';
  }
  const perintah = ALIAS[perintahDasar] ?? perintahDasar;
  const argumen = sisa.join(' ').trim();
  const peran = await peranBot(deps, pesan.from.id);
  const nama = pesan.from.first_name;

  const k = { deps, pesan: pesan as Pesan, peran, perintah, argumen, nama: nama || '', asliAdmin, teksPerintah, dariTombol };
  return (await perintahSatu(k)) ?? (await perintahDua(k)) ?? { dibalas: false, alasan: 'perintah tidak dikenal' };
}
