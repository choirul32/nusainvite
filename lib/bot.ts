import type { Db } from './db';
import { cariAnggota } from './anggota.ts';
import { ringkasan } from './dashboard.ts';
import { ubahTema, ambilAcara } from './acara.ts';
import { ambilOpsi, setOpsi, jadikanTeks } from './opsi-notif.ts';
import { buatAcara, tambahSesi } from './acara.ts';
import { terbitkanDanSapuMusik } from './terbit.ts';
import { tambahTamu } from './tamu.ts';
import { tamuBelumJawab, teksPengingat } from './pengingat.ts';
import { kirimPesan, jawabCallback, editPesan } from './telegram-api.ts';
import { menuUtama, submenu, judulSubmenu, GRUP, HAPUS_KEYBOARD, perintahDariMenu } from './menu.ts';
import { buatKodeMasuk } from './kode-masuk.ts';
import { tambahAnggota, hapusAnggota } from './anggota.ts';
import { daftarTemplate, buatPesanan, pesananAktif, cariPesanan, pesananMenunggu, simpanBukti, tandaiLunas, tandaiBatal } from './pesanan.ts';

export type Update = {
  update_id: number;
  callback_query?: {
    id: string;
    data?: string;
    from: { id: number; first_name?: string };
    message?: { message_id: number; chat: { id: number } };
  };
  message?: {
    message_id: number;
    chat: { id: number };
    from?: { id: number; first_name?: string };
    text?: string;
    photo?: { file_id: string }[];
  };
};

export type BotDeps = {
  db: Db;
  appUrl: string;
  botToken: string;
  fetchImpl?: typeof fetch;
  adminTgId?: number;
  paymentInfo?: string;
};

const esc = (s: unknown) => String(s ?? '').replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c] as string));

async function kirim(deps: BotDeps, chatId: number, text: string, keyboard?: unknown) {
  /* Setiap balasan ke pemilik/petugas membawa menu, supaya tidak perlu /menu. */
  let bawah = keyboard;
  if (bawah === undefined) {
    const a = await cariAnggota(deps.db, chatId).catch(() => null);
    if (a) bawah = menuUtama(a.peran as 'pemilik' | 'petugas');
  }
  await kirimPesan(deps.botToken, { chat_id: chatId, text, parse_mode: 'HTML', ...(bawah ? { reply_markup: bawah } : {}) }, {
    fetchImpl: deps.fetchImpl,
  });
}

const BANTUAN = [
  '<b>Perintah Nusainvite</b>',
  '/start — menu utama',
  '/menu — tampilkan menu tombol',
  '/pengingat — teks siap kirim untuk tamu yang belum jawab',
  '/template — lihat template dan harga',
  '/pesan boarding-pass — buat pesanan',
  '/bayar — cara bayar dan kirim bukti',
  '/status — status pesanan',
  '/rekap — angka RSVP dan check-in',
  '/masuk — kode masuk dashboard web',
  '/petugas 123456789 — undang petugas check-in',
  '/petugas hapus 123456789 — cabut akses petugas',
  '/buat Rani & Dimas — buat acara pertama',
  '/sesi Nama | 2027-02-20 18:30 | Lokasi — tambah sesi',
  '/tamu Nama | kuota — tambah tamu dan dapat link pribadi',
  '/terbit — terbitkan perubahan acara (pemilik)',
  '/notif — atur notifikasi: /notif rekap off, /notif rsvp off',
  '/tema — ganti tampilan undangan: /tema biru atau /tema boarding',
  '/bantuan — pesan ini',
].join('\n');

/* Proses satu update. Mengembalikan {dibalas} supaya tes bisa memastikan
   update ganda tidak dibalas dua kali. */
export async function tanganiUpdate(deps: BotDeps, update: Update): Promise<{ dibalas: boolean; alasan?: string }> {
  let pesan = update.message;

  /* Tombol inline mengirim callback_query, bukan message: jawab dulu lalu olah
     sebagai perintah biasa (menu:<perintah>). */
  if (!pesan && update.callback_query) {
    const cb = update.callback_query;
    const data = (cb.data || '').trim();
    const chatId = cb.message?.chat?.id ?? cb.from.id;
    await jawabCallback(deps.botToken, cb.id, {}, { fetchImpl: deps.fetchImpl });

    const anggotaCb = await cariAnggota(deps.db, cb.from.id);
    const peranCb = (anggotaCb?.peran as 'pemilik' | 'petugas' | undefined) ?? 'tamu';
    const pesanId = cb.message?.message_id ?? 0;

    /* Tukar isi balon yang sama; kirim baru hanya bila edit ditolak Telegram. */
    const gantiMenu = async (teks: string, kb: unknown) => {
      const hasil = await editPesan(deps.botToken, chatId, pesanId, teks, kb, { fetchImpl: deps.fetchImpl });
      if (hasil === 'gagal') await kirim(deps, chatId, teks, kb);
    };

    if (data === 'nav:utama' || data === 'noop') {
      await gantiMenu('<b>Menu Nusainvite</b>\nPilih kategori:', menuUtama(peranCb));
      return { dibalas: true };
    }

    if (data.startsWith('nav:')) {
      const grupId = data.slice(4);
      if (GRUP[grupId]) {
        await gantiMenu(`${judulSubmenu(grupId)}\nPilih salah satu:`, submenu(grupId));
        return { dibalas: true };
      }
      await gantiMenu('<b>Menu Nusainvite</b>', menuUtama(peranCb));
      return { dibalas: true };
    }

    if (data.startsWith('menu:')) {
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

  // Bukti transfer berupa foto: simpan ke pesanan yang masih menunggu bayar.
  if (pesan.photo?.length) {
    const o = await pesananAktif(deps.db, pesan.from.id);
    if (!o) return { dibalas: false, alasan: 'tidak ada pesanan' };
    if (o.status === 'lunas') {
      await kirim(deps, pesan.chat.id, 'Pesanan kamu sudah lunas ✅');
      return { dibalas: true };
    }
    const h = await simpanBukti(deps.db, o.kode, pesan.photo[pesan.photo.length - 1].file_id);
    await kirim(deps, pesan.chat.id, h.ok
      ? `Bukti diterima untuk pesanan <b>${esc(o.kode)}</b>. Admin akan memeriksa, lalu kamu dapat kabar di sini.`
      : `Gagal menyimpan bukti: ${esc(h.alasan)}`);
    if (h.ok && deps.adminTgId) {
      await kirim(deps, deps.adminTgId,
        `Bukti bayar baru: <b>${esc(o.kode)}</b> · ${esc(o.templateNama || '')} · Rp${o.harga.toLocaleString('id-ID')}\n` +
        `Verifikasi: <code>/lunas ${esc(o.kode)}</code>`);
    }
    return { dibalas: true };
  }

  if (!pesan.text) return { dibalas: false, alasan: 'bukan pesan teks' };
  const teks = pesan.text.trim();
  const teksPerintah = perintahDariMenu(teks) ?? teks;
  if (!teksPerintah.startsWith('/')) return { dibalas: false, alasan: 'bukan perintah' };
  const [perintahMentah, ...sisa] = teksPerintah.split(/\s+/);
  const perintah = perintahMentah.split('@')[0].toLowerCase();
  const argumen = sisa.join(' ').trim();
  const anggota = await cariAnggota(deps.db, pesan.from.id);

  if (perintah === '/start') {
    // Deep link: /start <token tamu> atau /start NI-XXXXX
    if (/^[A-Za-z0-9_-]{32,64}$/.test(argumen)) {
      const [g] = await deps.db.query<{ ada: string }>(`select 1 as ada from guests where token = $1 and dihapus_pada is null`, [argumen]);
      if (g) {
        await kirim(deps, pesan.chat.id,
          'Undangan kamu sudah siap. Ketuk tombol di bawah untuk membukanya.',
          { inline_keyboard: [[{ text: 'Buka undangan', url: `${deps.appUrl}/u/${argumen}` }]] });
        return { dibalas: true };
      }
    }
    if (/^NI-[A-Z0-9]{5}$/i.test(argumen)) {
      const o = await cariPesanan(deps.db, argumen);
      if (o) {
        await kirim(deps, pesan.chat.id,
          `Pesanan <b>${esc(o.kode)}</b>\nTemplate: ${esc(o.templateNama || '-')}\nStatus: <b>${esc(o.status.replace('_', ' '))}</b>\nTotal: Rp${o.harga.toLocaleString('id-ID')}`);
        return { dibalas: true };
      }
    }

    const tombol = deps.appUrl.startsWith('https://')
      ? { inline_keyboard: [[{ text: 'Buka dashboard', web_app: { url: `${deps.appUrl}/app` } }]] }
      : undefined;
    if (!anggota) {
      await kirim(deps, pesan.chat.id,
        `<b>Nusainvite</b> — undangan digital dengan QR check-in.\n\n` +
        'Pilih template, bayar, lalu isi data lewat dashboard di Telegram.\n\n' +
        'Mulai: <code>/template</code> atau <code>/pesan boarding-pass</code>',
        menuUtama('tamu'));
      return { dibalas: true };
    }
    const pesanan = await pesananAktif(deps.db, pesan.from.id);
    if (pesanan && pesanan.status !== 'lunas') {
      await kirim(deps, pesan.chat.id,
        `Halo ${esc(anggota.nama || pesan.from.first_name)}!\n\n` +
        `Pesanan <b>${esc(pesanan.kode)}</b> masih <b>${pesanan.status.replace('_', ' ')}</b>.\n` +
        `Kirim bukti transfer sebagai foto, atau cek <code>/bayar</code>.`, menuUtama(anggota.peran as 'pemilik' | 'petugas'));
      return { dibalas: true };
    }
    await kirim(deps, pesan.chat.id,
      `Halo ${esc(anggota.nama || pesan.from.first_name)}! Kamu masuk sebagai <b>${anggota.peran}</b>.\n\n` +
      (tombol ? 'Ketuk tombol di bawah untuk membuka dashboard.' : `Buka dashboard: ${esc(deps.appUrl)}/app`), tombol);
    await kirim(deps, pesan.chat.id, '<b>Menu Nusainvite</b>\nPilih kategori:', menuUtama(anggota.peran as 'pemilik' | 'petugas'));
    await kirim(deps, pesan.chat.id, 'Menu keyboard lama dimatikan — semua tombol ada di dalam chat.', HAPUS_KEYBOARD);
    return { dibalas: true };
  }

  if (perintah === '/menu') {
    const peran = (anggota?.peran as 'pemilik' | 'petugas' | undefined) ?? null;
    await kirim(deps, pesan.chat.id, '<b>Menu Nusainvite</b>\nPilih kategori:', menuUtama(peran ?? 'tamu'));
    await kirim(deps, pesan.chat.id, 'Siap. Tombol ada di atas.', HAPUS_KEYBOARD);
    return { dibalas: true };
  }

  if (perintah === '/buat' && anggota) {
    await kirim(deps, pesan.chat.id,
      'Kamu sudah punya acara — satu akun Telegram untuk satu acara.\n\n' +
      'Yang bisa diubah:\n• <code>/sesi Nama | 2027-02-20 18:30 | Lokasi</code>\n• <code>/tema biru</code>\n• <code>/terbit</code>', menuUtama('pemilik'));
    return { dibalas: true };
  }

  if (perintah === '/pengingat' && anggota) {
    const acara = await ambilAcara(deps.db, anggota.projectId);
    const konf = acara?.terbit ?? acara?.draft ?? null;
    const namaAcara = konf ? `${konf.nama1} & ${konf.nama2}` : 'acara kami';
    const daftar = await tamuBelumJawab(deps.db, anggota.projectId, deps.appUrl, 30);
    if (daftar.length === 0) {
      await kirim(deps, pesan.chat.id, 'Semua tamu sudah menjawab. 🎉', menuUtama('pemilik'));
      return { dibalas: true };
    }
    const contoh = teksPengingat(namaAcara, daftar.slice(0, 5));
    await kirim(deps, pesan.chat.id,
      `<b>${daftar.length} tamu belum menjawab</b>\n\n` +
      'Teks siap kirim (salin, lalu tempel ke WhatsApp/grup):\n' +
      `<pre>${esc(contoh)}</pre>` +
      (daftar.length > 5 ? `\n…dan ${daftar.length - 5} tamu lain — lengkapnya di dashboard (Ringkasan → Pengingat tamu).` : ''),
      menuUtama('pemilik'));
    return { dibalas: true };
  }

  if (perintah === '/template') {
    const ts = await daftarTemplate(deps.db);
    const baris = ts.map((t) => `• <b>${esc(t.nama)}</b> — Rp${t.harga.toLocaleString('id-ID')}\n  ${esc(t.deskripsi || '')}\n  pesan: <code>/pesan ${esc(t.kode)}</code>`).join('\n\n');
    await kirim(deps, pesan.chat.id, `<b>Template tersedia</b>\n\n${baris || 'Belum ada template aktif.'}`);
    return { dibalas: true };
  }

  if (perintah === '/pesan') {
    if (anggota) {
      await kirim(deps, pesan.chat.id, 'Kamu sudah punya acara. Satu akun Telegram untuk satu acara.');
      return { dibalas: true };
    }
    const kodeTemplate = (argumen.split(/\s+/)[0] || '').toLowerCase() || 'boarding-pass';
    const h = await buatPesanan(deps.db, { tgId: pesan.from.id, nama: pesan.from.first_name || '', kodeTemplate });
    if (!h.ok) {
      await kirim(deps, pesan.chat.id, `Gagal: ${esc(h.alasan)}\nLihat <code>/template</code>.`);
      return { dibalas: true };
    }
    const o = h.pesanan;
    await kirim(deps, pesan.chat.id,
      `Pesanan dibuat ✅\n\n` +
      `Template: <b>${esc(o.templateNama || o.templateKode || '')}</b>\n` +
      `Kode: <b>${esc(o.kode)}</b>\n` +
      `Total: <b>Rp${o.harga.toLocaleString('id-ID')}</b>\n\n` +
      `${esc(deps.paymentInfo || 'Info pembayaran belum diatur. Hubungi admin.')}\n\n` +
      `Setelah transfer, <b>kirim foto bukti</b> ke chat ini.`);
    if (deps.adminTgId) {
      await kirim(deps, deps.adminTgId, `Pesanan baru: <b>${esc(o.kode)}</b> dari ${esc(pesan.from.first_name || '')} (${pesan.from.id})`);
    }
    return { dibalas: true };
  }

  if (perintah === '/status') {
    const o = await pesananAktif(deps.db, pesan.from.id);
    await kirim(deps, pesan.chat.id, o
      ? `Pesanan <b>${esc(o.kode)}</b>\nTemplate: ${esc(o.templateNama || '-')}\nStatus: <b>${esc(o.status.replace('_', ' '))}</b>\nTotal: Rp${o.harga.toLocaleString('id-ID')}`
      : 'Belum ada pesanan. Mulai dengan <code>/template</code>.');
    return { dibalas: true };
  }

  if (perintah === '/bayar') {
    const o = await pesananAktif(deps.db, pesan.from.id);
    await kirim(deps, pesan.chat.id,
      (o ? `Pesanan <b>${esc(o.kode)}</b> · Rp${o.harga.toLocaleString('id-ID')} · ${esc(o.status.replace('_', ' '))}\n\n` : '') +
      `${esc(deps.paymentInfo || 'Info pembayaran belum diatur. Hubungi admin.')}\n\n` +
      'Kirim foto bukti transfer ke chat ini.');
    return { dibalas: true };
  }

  if (perintah === '/pesanan' || perintah === '/lunas' || perintah === '/tolak') {
    if (!deps.adminTgId || pesan.from.id !== deps.adminTgId) {
      await kirim(deps, pesan.chat.id, 'Perintah ini hanya untuk admin.');
      return { dibalas: true };
    }
    if (perintah === '/pesanan') {
      const daftar = await pesananMenunggu(deps.db);
      const baris = daftar.map((o) => `• <b>${esc(o.kode)}</b> · ${esc(o.templateNama || '-')} · Rp${o.harga.toLocaleString('id-ID')} · ${esc(o.status.replace('_', ' '))}${o.buktiFileId ? ' · bukti ✓' : ''}`).join('\n');
      await kirim(deps, pesan.chat.id, `<b>Pesanan menunggu</b>\n\n${baris || 'Tidak ada.'}`);
      return { dibalas: true };
    }
    const kode = argumen.trim();
    if (!kode) {
      await kirim(deps, pesan.chat.id, `Format: <code>${perintah} NI-XXXXX</code>`);
      return { dibalas: true };
    }
    const h = perintah === '/lunas'
      ? await tandaiLunas(deps.db, kode, pesan.from.id)
      : await tandaiBatal(deps.db, kode, pesan.from.id);
    if (!h.ok) {
      await kirim(deps, pesan.chat.id, `Gagal: ${esc(h.alasan)}`);
      return { dibalas: true };
    }
    await kirim(deps, pesan.chat.id, perintah === '/lunas'
      ? `Pesanan ${esc(kode)} ditandai <b>lunas</b>. Pelanggan bisa mengisi data dan menerbitkan undangan.`
      : `Pesanan ${esc(kode)} dibatalkan.`);
    const o = await cariPesanan(deps.db, kode);
    if (o) {
      const [m] = await deps.db.query<{ tg_id: string }>(`select tg_id::text from members where project_id = $1 and peran = 'pemilik' limit 1`, [o.projectId]);
      if (m) {
        await kirim(deps, Number(m.tg_id), perintah === '/lunas'
          ? `Pembayaran <b>${esc(kode)}</b> diterima ✅\n\nLengkapi data di dashboard: <code>/start</code>`
          : `Pesanan <b>${esc(kode)}</b> dibatalkan. Hubungi admin kalau ada pertanyaan.`);
      }
    }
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

  if (perintah === '/notif') {
    if (anggota.peran !== 'pemilik') {
      await kirim(deps, pesan.chat.id, 'Hanya pemilik acara yang bisa mengubah notifikasi.');
      return { dibalas: true };
    }
    const [kunci, nilai] = argumen.toLowerCase().split(/\s+/);
    if (!kunci) {
      const opsi = await ambilOpsi(deps.db, anggota.projectId);
      await kirim(deps, pesan.chat.id,
        `<b>Notifikasi acara ini</b>\n${jadikanTeks(opsi)}\n\nUbah: <code>/notif rekap on|off</code> atau <code>/notif rsvp on|off</code>`);
      return { dibalas: true };
    }
    if (!['rekap', 'rsvp'].includes(kunci) || !['on', 'off', 'aktif', 'mati'].includes(nilai || '')) {
      await kirim(deps, pesan.chat.id, 'Format: <code>/notif rekap on|off</code> atau <code>/notif rsvp on|off</code>');
      return { dibalas: true };
    }
    const nyala = nilai === 'on' || nilai === 'aktif';
    const opsi = await setOpsi(deps.db, anggota.projectId, kunci as 'rekap' | 'rsvp', nyala);
    await kirim(deps, pesan.chat.id, `Disimpan.\n${jadikanTeks(opsi)}`);
    return { dibalas: true };
  }

  if (perintah === '/tema') {
    if (anggota.peran !== 'pemilik') {
      await kirim(deps, pesan.chat.id, 'Hanya pemilik acara yang bisa mengganti tema.');
      return { dibalas: true };
    }
    const pilihan = argumen.toLowerCase().trim();
    if (!pilihan) {
      await kirim(deps, pesan.chat.id,
        '<b>Tema undangan</b>\n' +
        '• <code>biru</code> — <b>Boarding Pass</b> lengkap: terang, animasi, galeri, kisah, amplop digital, musik (disarankan)\n' +
        '• <code>boarding</code> — tiket klasik navy/amber, lebih sederhana (tanpa galeri dan musik)\n\n' +
        'Ubah: <code>/tema biru</code> atau <code>/tema boarding</code>');
      return { dibalas: true };
    }
    if (!['boarding', 'biru'].includes(pilihan)) {
      await kirim(deps, pesan.chat.id, 'Pilihan tema: <code>boarding</code> atau <code>biru</code>.');
      return { dibalas: true };
    }
    const h = await ubahTema(deps.db, anggota.projectId, pilihan as 'boarding' | 'biru');
    await kirim(deps, pesan.chat.id, h.ok
      ? `Tema diganti ke <b>${esc(pilihan)}</b>. Buka tautan tamu untuk melihat.`
      : `Gagal: ${esc(h.alasan)}`);
    return { dibalas: true };
  }

  if (perintah === '/masuk') {
    const { kode } = await buatKodeMasuk(deps.db, { tgId: pesan.from.id, projectId: anggota.projectId });
    await kirim(deps, pesan.chat.id,
      `<b>Kode masuk dashboard</b>\n` +
      `<code>${esc(kode)}</code>\n\n` +
      `Buka ${esc(deps.appUrl)}/masuk lalu tempel kode di atas.\n` +
      `Berlaku 15 menit dan hanya bisa dipakai sekali.`);
    return { dibalas: true };
  }

  if (perintah === '/petugas') {
    if (anggota.peran !== 'pemilik') {
      await kirim(deps, pesan.chat.id, 'Hanya pemilik yang bisa mengatur petugas.');
      return { dibalas: true };
    }
    const bagian = argumen.split(/\s+/).filter(Boolean);
    const cabut = (bagian[0] || '').toLowerCase() === 'hapus';
    const idMentah = cabut ? bagian[1] : bagian[0];
    const nama = cabut ? '' : bagian.slice(1).join(' ');
    if (!idMentah || !/^\d{4,}$/.test(idMentah)) {
      await kirim(deps, pesan.chat.id,
        'Format: <code>/petugas 123456789</code> untuk mengundang, <code>/petugas hapus 123456789</code> untuk mencabut.\n' +
        'Minta petugas mengirim /start ke bot supaya ID-nya terlihat.');
      return { dibalas: true };
    }
    const h = cabut
      ? await hapusAnggota(deps.db, anggota.projectId, Number(idMentah))
      : await tambahAnggota(deps.db, anggota.projectId, { tgId: Number(idMentah), nama });
    await kirim(deps, pesan.chat.id, h.ok
      ? cabut
        ? `Akses petugas <code>${esc(idMentah)}</code> dicabut. Sesi dashboard-nya langsung tidak berlaku.`
        : `Petugas <code>${esc(idMentah)}</code> ditambahkan.\nMinta dia membuka bot ini lalu kirim /masuk untuk membuka dashboard.`
      : `Gagal: ${esc(h.alasan)}`);
    return { dibalas: true };
  }

  if (perintah === '/sesi') {
    if (anggota.peran !== 'pemilik') {
      await kirim(deps, pesan.chat.id, 'Hanya pemilik yang bisa menambah sesi.');
      return { dibalas: true };
    }
    if (!argumen) {
      const rows = await deps.db.query<{ nama: string; mulai: string; lokasi: string }>(
        `select nama, mulai::text, coalesce(lokasi,'') lokasi from event_sessions where project_id = $1 order by mulai`,
        [anggota.projectId],
      );
      const teks = rows.length
        ? rows.map((r, i) => `${i + 1}. <b>${esc(r.nama)}</b> — ${new Date(r.mulai).toLocaleString('id-ID', { timeZone: 'Asia/Jakarta', dateStyle: 'medium', timeStyle: 'short' })} WIB${r.lokasi ? `\n   ${esc(r.lokasi)}` : ''}`).join('\n')
        : 'Belum ada sesi.';
      await kirim(deps, pesan.chat.id,
        `<b>Sesi acara</b>\n${teks}\n\nTambah: <code>/sesi Resepsi | 2027-02-20 18:30 | Gedung Melati</code>`,
        menuUtama('pemilik'));
      return { dibalas: true };
    }
    const [namaSesi, waktuMentah, lokasi] = argumen.split('|').map((x) => (x || '').trim());
    const m = (waktuMentah || '').match(/^(\d{4}-\d{2}-\d{2})[ T](\d{2}:\d{2})$/);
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
    const h = await terbitkanDanSapuMusik(deps.db, anggota.projectId);
    await kirim(deps, pesan.chat.id, h.ok ? 'Perubahan diterbitkan. Tamu sekarang melihat versi terbaru.' : `Belum bisa diterbitkan: ${esc(h.alasan)}`);
    return { dibalas: true };
  }

  if (perintah === '/tamu') {
    if (anggota.peran !== 'pemilik') {
      await kirim(deps, pesan.chat.id, 'Hanya pemilik yang bisa menambah tamu.');
      return { dibalas: true };
    }
    if (!argumen) {
      const rows = await deps.db.query<{ nama: string; kuota: number; hadir: string; jawab: string }>(
        `select g.nama, g.kuota,
                (select count(*)::text from rsvp r where r.guest_id = g.id and r.status = 'hadir') hadir,
                (select count(*)::text from rsvp r where r.guest_id = g.id) jawab
           from guests g where g.project_id = $1 and g.dihapus_pada is null
          order by g.nama limit 60`,
        [anggota.projectId],
      );
      if (rows.length === 0) {
        await kirim(deps, pesan.chat.id,
          'Belum ada tamu.\n\nTambah satu per satu:\n<code>/tamu Budi Santoso | 2</code>\n' +
          'Atau impor CSV lewat dashboard (tab Tamu).', menuUtama('pemilik'));
        return { dibalas: true };
      }
      const baris = rows.map((r, i) =>
        `${i + 1}. <b>${esc(r.nama)}</b> · ${r.kuota} org · ${r.jawab === '0' ? 'belum jawab' : `hadir ${r.hadir}`}`,
      ).join('\n');
      await kirim(deps, pesan.chat.id,
        `<b>Tamu (${rows.length})</b>\n${baris}\n\n` +
        'Tambah: <code>/tamu Nama | kuota</code> · Tautan pribadi ada di dashboard.',
        menuUtama('pemilik'));
      return { dibalas: true };
    }
    const [namaMentah, kuotaMentah] = argumen.split('|').map((x) => x.trim());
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

  await kirim(deps, pesan.chat.id,
    'Perintah itu belum ada. Pilih lewat menu di bawah, atau kirim /bantuan.',
    menuUtama((anggota?.peran as 'pemilik' | 'petugas' | undefined) ?? 'tamu'));
  return { dibalas: true };
}
