import type { BotDeps, Pesan } from './inti.ts';
import { BANTUAN, DIKERJAKAN_ADMIN, PERINTAH_ADMIN_SAJA, esc, kabariKlienLunas, kabariPemesanBatal, keAdmin, kirim, kirimFoto, kirimInstruksiBayar, kirimKartu, peranBot, proyekKlien, sinkronPerintah, teksNotif, tombolNotif } from './inti.ts';
import type { Db } from '../db';
import { cariAnggota } from '../anggota.ts';
import { tgAdmin } from '../admin.ts';
import { ringkasan } from '../dashboard.ts';
import { ambilAcara } from '../acara.ts';
import { ambilOpsi, setOpsi, jadikanTeks, type OpsiNotif } from '../opsi-notif.ts';
import { tamuBelumJawab, teksPengingat } from '../pengingat.ts';
import { kirimPesan, jawabCallback, editPesan, panggilBot } from '../telegram-api.ts';
import { menuUtama, submenu, judulSubmenu, GRUP, HAPUS_KEYBOARD, MENU_KECIL, perintahDariMenu, type PeranMenu } from '../menu.ts';
import { setujui, mintaRevisi, statusPersetujuan, hashDraft, pastikanTokenPratinjau, isiPratinjau } from '../persetujuan.ts';
import { teruskanKeAdmin, balasAdmin } from '../relay.ts';
import { kirimLinkTamu } from '../link-tamu.ts';
import { tautanTamu } from '../tautan-tamu.ts';
import { modeKlienAktif, setModeKlien, adaPetaRelay, hapusDataUji } from '../mode-uji.ts';
import { pasangPerintahChat } from '../perintah-bot.ts';
import { tukarKodeKlien } from '../tautan-klien.ts';
import { daftarAcaraAktif, teksAcaraAktif, tombolAcaraAktif } from '../acara-aktif.ts';
import {
  sudahLunas, punyaAcaraBerjalan, daftarTemplate, buatPesanan, pesananAktif, cariPesanan, pesananMenunggu, simpanBukti, tandaiLunas, tandaiBatal,
  cariTemplate, tolakBukti, batalOlehPemesan,
  type Pesanan,
} from '../pesanan.ts';
import {
  T, kb, KB_SAMBUTAN, KB_BAYAR, KB_DITOLAK, KB_DIBATALKAN, ALASAN_TOLAK, BANTUAN_TAMU, TEKS_MINTA_BUKTI, TEKS_TANYA, TEKS_DITERUSKAN,
  teksSambutan, teksStatus, kbStatus, teksKartuPaket, kbKartuPaket, teksRingkasan, kbRingkasan, teksInstruksiBayar,
  teksBuktiDiterima, teksBuktiDitolak, teksDibatalkan, teksLunas, infoBayar, simpanPengaturan,
} from '../jualan.ts';

export async function perintahSatu(k: { deps: BotDeps; pesan: Pesan; peran: PeranMenu; perintah: string; argumen: string; nama?: string; asliAdmin?: boolean; teksPerintah?: string; dariTombol?: { chatId: number; pesanId: number } | null }) {
  const { deps, pesan, peran, perintah, argumen, nama, asliAdmin = false, teksPerintah = '', dariTombol = null } = k;

  if (perintah === '/modeklien' || perintah === '/modeadmin') {
    // Mode uji: di produksi (tanpa ALLOW_TEST_MODE=1) dan untuk selain admin, diabaikan.
    if (!deps.allowTestMode || !asliAdmin) return { dibalas: false, alasan: 'mode uji mati' };
    const aktif = perintah === '/modeklien';
    await setModeKlien(deps, pesan.from.id, aktif);
    const peranBaru = await peranBot(deps, pesan.from.id);
    await kirim(deps, pesan.chat.id, aktif
      ? '🧪 <b>Mode klien aktif.</b>\n' +
        `Pesanmu sekarang diperlakukan sebagai <b>${peranBaru}</b>. Pesan terusan untuk admin tetap masuk ke chat ini; ` +
        'reply pesan terusan itu untuk menjawab sebagai admin.\n' +
        '<code>/pesanan</code>, <code>/lunas</code>, <code>/tolak</code> tetap bisa dipakai.\n' +
        'Kembali: <code>/modeadmin</code>'
      : 'Mode admin aktif kembali.', 'menu');
    await sinkronPerintah(deps, pesan.from.id);
    return { dibalas: true };
  }

  if (perintah === '/resetuji') {
    // Mode uji saja: hapus acara + pesanan uji milik akun admin supaya bisa pesan ulang.
    // Mode klien dipertahankan: /resetuji membersihkan data, bukan mengganti peran.
    if (!deps.allowTestMode || !asliAdmin) return { dibalas: false, alasan: 'mode uji mati' };
    const h = await hapusDataUji(deps.db, pesan.from.id);
    const bagian = [
      `${h.acara} acara`,
      `${h.pesanan} pesanan`,
      ...(h.keanggotaan ? [`${h.keanggotaan} keanggotaan di acara orang lain`] : []),
    ];
    await kirim(deps, pesan.chat.id,
      `🧹 Data uji dihapus: ${bagian.join(', ')}.\n` +
      (await modeKlienAktif(deps, pesan.from.id)
        ? 'Mode klien tetap aktif, jadi kamu bisa langsung <code>/template</code> lalu <code>/pesan</code>.'
        : 'Kamu sekarang admin. Kirim <code>/modeklien</code> kalau mau pesan sebagai klien.'), 'menu');
    return { dibalas: true };
  }

  /* Admin membuat undangan di dashboard web; klien menautkan dirinya lewat kode di sini.
     Tanpa ini, /rekap /link /pratinjau /notif tidak tahu acara mana milik klien. */
  if (perintah === '/mulai' || perintah === '/tautkan') {
    const kode = argumen.trim();
    if (!kode) {
      await kirim(deps, pesan.chat.id,
        'Kirim kode undangan dari admin dalam satu pesan, contoh:\n<code>/mulai ABCD-EFGH</code>', null);
      return { dibalas: true };
    }
    const h = await tukarKodeKlien(deps.db, { kode, tgId: pesan.from.id, nama: pesan.from.first_name });
    if (!h.ok) {
      await kirim(deps, pesan.chat.id, `Kode tidak bisa dipakai: ${esc(h.alasan)}.`, null);
      return { dibalas: true };
    }
    await kirim(deps, pesan.chat.id,
      'Terima kasih! Undangan Anda sudah tersambung ke akun Telegram ini.\n' +
      'Sekarang Anda bisa memakai tombol di bawah.', menuUtama('klien'));
    return { dibalas: true };
  }

  if (perintah === '/start') {
    // Deep link: /start <token tamu> atau /start NI-XXXXX
    if (/^[A-Za-z0-9_-]{32,64}$/.test(argumen)) {
      const [g] = await deps.db.query<{ slug: string | null }>(
        `select p.slug from guests g join projects p on p.id = g.project_id
          where g.token = $1 and g.dihapus_pada is null`, [argumen]);
      if (g) {
        await kirim(deps, pesan.chat.id,
          'Undangan kamu sudah siap. Ketuk tombol di bawah untuk membukanya.',
          { inline_keyboard: [[{ text: 'Buka undangan', url: tautanTamu(deps.appUrl, g.slug, argumen) }]] });
        return { dibalas: true };
      }
    }
    if (/^NI-[A-Z0-9]{5}$/i.test(argumen)) {
      const o = await cariPesanan(deps.db, argumen);
      // Hanya pemesannya sendiri yang melihat rincian pesanan.
      if (o && o.tgId === String(pesan.from.id)) {
        await kirim(deps, pesan.chat.id, teksStatus(o), kbStatus(o));
        return { dibalas: true };
      }
    }

    if (peran === 'admin' || peran === 'petugas') {
      if (peran === 'petugas') {
        await kirim(deps, pesan.chat.id,
          `Halo ${esc(nama)}! Kamu terdaftar sebagai <b>petugas</b>.\n\n` +
          'Check-in sekarang lewat link akses dari admin (dashboard → undangan → tab Petugas). ' +
          'Buka link itu di HP, pilih sesi, lalu pindai QR tamu — tidak perlu akun.');
        return { dibalas: true };
      }
      const https = deps.appUrl.startsWith('https://');
      const tujuan = `${deps.appUrl}/dasbor`;
      const tombol = https ? { inline_keyboard: [[{ text: 'Buka dashboard', web_app: { url: tujuan } }]] } : null;
      await kirim(deps, pesan.chat.id,
        `Halo ${esc(nama)}! Kamu masuk sebagai <b>admin</b>.\n\n` +
        (https ? 'Ketuk tombol di bawah untuk membuka dashboard.\n' : `Buka: ${esc(tujuan)}\n`) +
        'Masuk memakai email + kata sandi. Kirim /masuk kalau perlu tautannya.', tombol);
      await kirim(deps, pesan.chat.id, '<b>Menu Nusainvite</b>\nPilih kategori:', 'menu');
      await kirim(deps, pesan.chat.id, 'Menu keyboard lama dimatikan — semua tombol ada di dalam chat.', HAPUS_KEYBOARD);
    } else if (peran === 'klien') {
      // Klien tetap butuh 3 tombol jualan (contoh, paket, tanya admin), sama seperti tamu:
      // mereka yang paling mungkin pesan acara kedua. Menu klien menyusul di balasan berikutnya.
      await kirim(deps, pesan.chat.id,
        teksSambutan(nama, argumen === 'dari_undangan',
          'Acara kamu sedang disiapkan admin. Contoh undangan, paket, dan tautan rekap tetap ada di bawah; ' +
          'kirim data acara, foto, atau daftar tamu sebagai pesan biasa di chat ini.'),
        KB_SAMBUTAN);
      await kirim(deps, pesan.chat.id, '<b>Menu klien</b>\nRekap, tautan tamu, pratinjau, dan pengingat:', 'menu');
      await kirim(deps, pesan.chat.id, 'Menu keyboard lama dimatikan — semua tombol ada di dalam chat.', HAPUS_KEYBOARD);
    } else {
      const pesanan = await pesananAktif(deps.db, pesan.from.id);
      if (pesanan && (pesanan.status === 'menunggu_bayar' || pesanan.status === 'menunggu_verifikasi')) {
        await kirim(deps, pesan.chat.id, `Halo ${esc(nama)}! 👋\n\n` + teksStatus(pesanan), kbStatus(pesanan));
      } else {
        await kirim(deps, pesan.chat.id, teksSambutan(nama, argumen === 'dari_undangan'), KB_SAMBUTAN);
      }
    }
    await sinkronPerintah(deps, pesan.from.id);
    return { dibalas: true };
  }

  if (perintah === '/menu') {
    await kirim(deps, pesan.chat.id, '<b>Menu Nusainvite</b>\nPilih kategori:', 'menu');
    await kirim(deps, pesan.chat.id, 'Siap. Tombol ada di atas.', HAPUS_KEYBOARD);
    await sinkronPerintah(deps, pesan.from.id);
    return { dibalas: true };
  }

  if (perintah === '/masuk') {
    if (peran === 'admin') {
      await kirim(deps, pesan.chat.id,
        `<b>Masuk dashboard</b>\n` +
        `Buka ${esc(deps.appUrl)}/masuk dan masuk dengan email + kata sandi admin.\n\n` +
        `Belum punya kata sandi? Minta pemilik menjalankan scripts/tambah-admin.ts.`);
      return { dibalas: true };
    }
    if (peran === 'petugas') {
      await kirim(deps, pesan.chat.id,
        'Check-in sekarang lewat link akses, bukan kode.\n' +
        'Minta admin membuka dashboard → undangan → tab <b>Petugas</b>, lalu kirimkan link untukmu. ' +
        'Link itu langsung membuka pemindai QR tanpa akun.');
      return { dibalas: true };
    }
    if (peran === 'klien') {
      await kirim(deps, pesan.chat.id, DIKERJAKAN_ADMIN);
      return { dibalas: true };
    }
    await kirim(deps, pesan.chat.id, 'Halaman masuk hanya untuk admin dan petugas check-in.');
    return { dibalas: true };
  }

  if (PERINTAH_ADMIN_SAJA.includes(perintah) && peran === 'klien') {
    await kirim(deps, pesan.chat.id, DIKERJAKAN_ADMIN);
    return { dibalas: true };
  }

  if (perintah === '/link' && peran === 'klien') {
    const projectId = await proyekKlien(deps, pesan.from.id);
    const acara = projectId === null ? null : await ambilAcara(deps.db, projectId);
    if (projectId === null || !acara?.publishedAt) {
      await kirim(deps, pesan.chat.id, 'Daftar link tersedia setelah undangan diterbitkan.');
      return { dibalas: true };
    }
    await kirimLinkTamu({ db: deps.db, botToken: deps.botToken, appUrl: deps.appUrl, fetchImpl: deps.fetchImpl }, projectId);
    return { dibalas: true };
  }

  if (perintah === '/pratinjau' || perintah === '/hubungi' || perintah === '/pengingat' || perintah === '/rekap' || perintah === '/notif') {
    const projectId = peran === 'klien' ? await proyekKlien(deps, pesan.from.id) : null;
    if (projectId === null) {
      await kirim(deps, pesan.chat.id, peran === 'tamu'
        ? 'Perintah ini untuk klien yang pesanannya sudah lunas. Mulai dengan <code>/template</code>.'
        : 'Perintah ini untuk klien yang punya acara.');
      return { dibalas: true };
    }

    if (perintah === '/hubungi') {
      await kirim(deps, pesan.chat.id, '💬 Tulis pesanmu untuk admin di bawah ini, boleh juga foto atau berkas.',
        { force_reply: true, input_field_placeholder: 'Pesan untuk admin' });
      return { dibalas: true };
    }

    if (perintah === '/pratinjau') {
      const acara = await ambilAcara(deps.db, projectId);
      const status = await statusPersetujuan(deps.db, projectId);
      const hash = await hashDraft(deps.db, projectId);
      const linkPratinjau = async () => `${deps.appUrl}/p/${await pastikanTokenPratinjau(deps.db, projectId)}`;
      if (status === 'menunggu' && hash) {
        const isi = isiPratinjau(await linkPratinjau(), projectId, hash.slice(0, 16));
        await kirim(deps, pesan.chat.id, isi.text, isi.reply_markup);
      } else if (status === 'revisi') {
        await kirim(deps, pesan.chat.id, '✏️ Permintaan revisimu sedang dikerjakan admin. Pratinjau baru akan dikirim di chat ini.');
      } else if (acara?.publishedAt) {
        await kirim(deps, pesan.chat.id, '✉️ Undanganmu sudah terbit.', {
          inline_keyboard: [[{ text: '🔗 Link tamu', callback_data: 'menu:/link' }], [{ text: '« Menu', callback_data: 'nav:baru' }]],
        });
      } else if (status === 'disetujui') {
        await kirim(deps, pesan.chat.id, '✅ Pratinjau sudah kamu setujui. Admin akan segera menerbitkan undanganmu.', {
          inline_keyboard: [[{ text: 'Buka pratinjau', url: await linkPratinjau() }], [{ text: '« Menu', callback_data: 'nav:baru' }]],
        });
      } else {
        await kirim(deps, pesan.chat.id, '⏳ Admin sedang menyiapkan pratinjau undanganmu. Kamu akan dapat kabar di chat ini.');
      }
      return { dibalas: true };
    }

    if (perintah === '/pengingat') {
      const acara = await ambilAcara(deps.db, projectId);
      const konf = acara?.terbit ?? acara?.draft ?? null;
      const namaAcara = konf?.nama1 && konf?.nama2 ? `${konf.nama1} & ${konf.nama2}` : 'acara kami';
      const daftar = await tamuBelumJawab(deps.db, projectId, deps.appUrl, 30);
      if (daftar.length === 0) {
        await kirim(deps, pesan.chat.id, 'Semua tamu sudah menjawab. 🎉');
        return { dibalas: true };
      }
      const contoh = teksPengingat(namaAcara, daftar.slice(0, 5));
      await kirim(deps, pesan.chat.id,
        `<b>${daftar.length} tamu belum menjawab</b>\n\n` +
        'Teks siap kirim (salin, lalu tempel ke WhatsApp/grup):\n' +
        `<pre>${esc(contoh)}</pre>` +
        (daftar.length > 5 ? `\n…dan ${daftar.length - 5} tamu lain.` : ''));
      return { dibalas: true };
    }

    if (perintah === '/rekap') {
      const r = await ringkasan(deps.db, projectId);
      const baris = r.sesi.map((s) => `• ${esc(s.nama)}: ${s.hadir} tamu, ${s.orang} orang, ${s.checkin} check-in`).join('\n');
      await kirim(deps, pesan.chat.id,
        `<b>Rekap acara</b>\n` +
        `Diundang ${r.diundang} · Hadir ${r.hadir} · Tidak ${r.tidak} · Belum ${r.belum}\n` +
        `Akan datang ${r.orangHadir} orang · Check-in ${r.sudahCheckin}\n\n${baris || 'Belum ada sesi.'}`);
      return { dibalas: true };
    }

    const [kunci, nilai] = argumen.toLowerCase().split(/\s+/);
    if (!kunci) {
      const opsi = await ambilOpsi(deps.db, projectId);
      await kirim(deps, pesan.chat.id, teksNotif(opsi), tombolNotif(opsi));
      return { dibalas: true };
    }
    if (!['rekap', 'rsvp'].includes(kunci) || !['on', 'off', 'aktif', 'mati'].includes(nilai || '')) {
      await kirim(deps, pesan.chat.id, 'Format: <code>/notif rekap on|off</code> atau <code>/notif rsvp on|off</code>');
      return { dibalas: true };
    }
    const nyala = nilai === 'on' || nilai === 'aktif';
    const opsi = await setOpsi(deps.db, projectId, kunci as 'rekap' | 'rsvp', nyala);
    const teksBaru = teksNotif(opsi, '<b>Disimpan.</b>');
    // Dari tombol ON/OFF: ubah balon yang sama supaya tidak menumpuk pesan.
    const diedit = dariTombol
      ? await editPesan(deps.botToken, dariTombol.chatId, dariTombol.pesanId, teksBaru, tombolNotif(opsi), { fetchImpl: deps.fetchImpl })
      : 'gagal';
    if (diedit === 'gagal') await kirim(deps, pesan.chat.id, teksBaru, tombolNotif(opsi));
    return { dibalas: true };
  }

  return null;
}
