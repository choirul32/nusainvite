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

export async function perintahDua(k: { deps: BotDeps; pesan: Pesan; peran: PeranMenu; perintah: string; argumen: string; nama?: string; asliAdmin?: boolean; teksPerintah?: string }) {
  const { deps, pesan, peran, perintah, argumen, nama, asliAdmin = false, teksPerintah = '' } = k;
  if (perintah === '/template') {
    // Satu kartu per paket: foto (kalau ada) + poin isi + tombol Lihat contoh / Pilih ini.
    const ts = await daftarTemplate(deps.db);
    if (!ts.length) {
      await kirim(deps, pesan.chat.id, 'Paket sedang disiapkan. Ketuk 💬 Tanya admin untuk info harga.', kb([T.tanya, T.menu]));
      return { dibalas: true };
    }
    for (const t of ts) {
      if (t.gambar_url) await kirimFoto(deps, pesan.chat.id, t.gambar_url, teksKartuPaket(t), kbKartuPaket(t));
      else await kirim(deps, pesan.chat.id, teksKartuPaket(t), kbKartuPaket(t));
    }
    await kirim(deps, pesan.chat.id, 'Masih ragu? Tanya admin dulu juga boleh 🙂', kb([T.tanya, T.menu]));
    return { dibalas: true };
  }

  if (perintah === '/contoh') {
    const ts = (await daftarTemplate(deps.db)).filter((t) => t.demo_url);
    await kirim(deps, pesan.chat.id, ts.length
      ? '<b>Contoh undangan</b>\nBuka seperti tamu sungguhan: coba konfirmasi hadir dan lihat QR-nya 👇'
      : 'Contoh undangan sedang disiapkan. Ketuk 💬 Tanya admin, nanti dikirimi contohnya.',
    kb(...ts.map((t) => [{ text: `👀 Contoh ${t.nama}`.slice(0, 60), url: t.demo_url as string }]), [T.paket], [T.tanya, T.menu]));
    return { dibalas: true };
  }

  if (perintah === '/tanya') {
    await kirim(deps, pesan.chat.id, TEKS_TANYA, kb([T.menu]));
    return { dibalas: true };
  }

  if (perintah === '/pilih') {
    const t = await cariTemplate(deps.db, argumen.split(/\s+/)[0] || '');
    if (!t) {
      await kirim(deps, pesan.chat.id, 'Paket tidak ditemukan. Pilih dari daftar paket ya.', kb([T.paket]));
      return { dibalas: true };
    }
    const aktif = await pesananAktif(deps.db, pesan.from.id);
    const diganti = aktif?.status === 'menunggu_bayar' && aktif.templateKode !== t.kode ? aktif.kode : null;
    await kirim(deps, pesan.chat.id, teksRingkasan(t, diganti), kbRingkasan(t.kode));
    return { dibalas: true };
  }

  if (perintah === '/sudahtransfer') {
    const o = await pesananAktif(deps.db, pesan.from.id);
    if (!o || o.status === 'batal' || o.status === 'lunas') {
      await kirim(deps, pesan.chat.id, o?.status === 'lunas' ? 'Pesananmu sudah lunas ✅' : 'Belum ada pesanan yang perlu dibayar.', kbStatus(o));
      return { dibalas: true };
    }
    await kirim(deps, pesan.chat.id, TEKS_MINTA_BUKTI, kb([T.tanya]));
    return { dibalas: true };
  }

  if (perintah === '/batal') {
    const o = await pesananAktif(deps.db, pesan.from.id);
    if (!o || o.status !== 'menunggu_bayar') {
      await kirim(deps, pesan.chat.id, o?.status === 'menunggu_verifikasi'
        ? 'Buktimu sedang dicek admin, jadi pesanan tidak bisa dibatalkan sendiri. Ketuk 💬 Tanya admin.'
        : 'Tidak ada pesanan yang bisa dibatalkan.', kbStatus(o));
      return { dibalas: true };
    }
    if (argumen !== 'ya') {
      await kirim(deps, pesan.chat.id, `Yakin batalkan pesanan <b>${esc(o.kode)}</b>?`,
        kb([{ text: '✖️ Ya, batalkan', callback_data: 'menu:/batal ya' }], [{ text: '« Tidak jadi', callback_data: 'menu:/status' }]));
      return { dibalas: true };
    }
    const kode = await batalOlehPemesan(deps.db, pesan.from.id);
    await kirim(deps, pesan.chat.id, kode ? teksDibatalkan(kode) : 'Pesanan tidak bisa dibatalkan.', KB_DIBATALKAN);
    if (kode) await keAdmin(deps, `Pesanan <b>${esc(kode)}</b> dibatalkan oleh pemesan.`);
    return { dibalas: true };
  }

  if (perintah === '/setbayar' || perintah === '/setpaket') {
    if (!asliAdmin) return { dibalas: false, alasan: 'bukan admin' };
    if (perintah === '/setbayar') {
      if (argumen) await simpanPengaturan(deps.db, 'bayar_teks', teksPerintah.replace(/^\S+\s*/, ''));
      const info = await infoBayar(deps.db, deps.paymentInfo);
      await kirim(deps, pesan.chat.id,
        (argumen ? 'Info bayar disimpan ✅\n\n' : '') +
        `<b>Info bayar sekarang</b>\n${esc(info.teks || '(belum diatur)')}\nQRIS: ${info.qris ? 'ada ✅' : 'belum ada'}\n\n` +
        'Ubah teks: <code>/setbayar BCA 1234567890 a.n. Nama</code> (boleh beberapa baris)\n' +
        'Ubah QRIS: kirim foto QRIS dengan caption <code>/setbayar</code>', null);
      return { dibalas: true };
    }
    // /setpaket <kode> demo <url> | /setpaket <kode> poin\n- a\n- b
    const [kodeT, bagian] = argumen.split(/\s+/);
    const isi = teksPerintah.replace(/^\S+\s+\S+\s+\S+\s*/, '').trim();
    if (kodeT && (bagian === 'demo' || bagian === 'poin') && isi) {
      const nilai = bagian === 'poin' ? isi.split('\n').map((p) => p.replace(/^[-•*\s]+/, '').trim()).filter(Boolean).join('\n') : isi;
      const kolom = bagian === 'demo' ? 'demo_url' : 'poin';
      const [t] = await deps.db.query<{ kode: string }>(`update templates set ${kolom} = $2 where kode = $1 returning kode`, [kodeT.toLowerCase(), nilai]);
      await kirim(deps, pesan.chat.id, t ? `Paket <b>${esc(t.kode)}</b>: ${bagian} disimpan ✅` : 'Kode paket tidak ditemukan.', null);
      return { dibalas: true };
    }
    const ts = await daftarTemplate(deps.db);
    await kirim(deps, pesan.chat.id,
      '<b>Paket</b>\n' + ts.map((t) => `• <code>${esc(t.kode)}</code> · demo ${t.demo_url ? '✅' : '—'} · poin ${t.poin ? '✅' : '—'} · foto ${t.gambar_url ? '✅' : '—'}`).join('\n') +
      '\n\nContoh:\n<code>/setpaket boarding-pass demo https://…/rani-dimas/to/token</code>\n' +
      '<code>/setpaket boarding-pass poin</code> lalu satu poin per baris\n' +
      'Foto: kirim gambar dengan caption <code>/setpaket boarding-pass</code>', null);
    return { dibalas: true };
  }

  if (perintah === '/pesan') {
    let kodeTemplate = (argumen.split(/\s+/)[0] || '').toLowerCase();
    if (!kodeTemplate) {
      // Tanpa pilihan: kalau hanya satu template, pakai itu; kalau lebih, tampilkan daftar.
      const ts = await daftarTemplate(deps.db);
      if (ts.length !== 1) {
        await kirim(deps, pesan.chat.id, 'Pilih paketnya dulu ya 👇', kb([T.paket]));
        return { dibalas: true };
      }
      kodeTemplate = ts[0].kode;
    }
    // Pesanan belum dibayar: paket sama → tampilkan lagi cara bayar; paket lain → ganti paket.
    const aktif = await pesananAktif(deps.db, pesan.from.id);
    if (aktif?.status === 'menunggu_bayar') {
      if (aktif.templateKode === kodeTemplate) {
        await kirimInstruksiBayar(deps, pesan.chat.id, aktif, false);
        return { dibalas: true };
      }
      await batalOlehPemesan(deps.db, pesan.from.id, 'ganti paket');
    }
    const h = await buatPesanan(deps.db, { tgId: pesan.from.id, nama: nama || '', kodeTemplate });
    if (!h.ok) {
      await kirim(deps, pesan.chat.id, `Belum bisa memesan: ${esc(h.alasan)}.`, kbStatus(aktif));
      return { dibalas: true };
    }
    const o = h.pesanan;
    await kirimInstruksiBayar(deps, pesan.chat.id, o, true);
    await keAdmin(deps, `Pesanan baru: <b>${esc(o.kode)}</b> dari ${esc(nama || '')} (${pesan.from.id})`);
    return { dibalas: true };
  }

  if (perintah === '/status') {
    const o = await pesananAktif(deps.db, pesan.from.id);
    await kirim(deps, pesan.chat.id, o ? teksStatus(o) : 'Belum ada pesanan. Lihat paketnya dulu yuk 👇', kbStatus(o));
    return { dibalas: true };
  }

  if (perintah === '/bayar') {
    const o = await pesananAktif(deps.db, pesan.from.id);
    if (o?.status === 'menunggu_bayar') await kirimInstruksiBayar(deps, pesan.chat.id, o, false);
    else await kirim(deps, pesan.chat.id, o ? teksStatus(o) : 'Belum ada pesanan. Pilih paket dulu ya 👇', kbStatus(o));
    return { dibalas: true };
  }

  if (perintah === '/pesanan' || perintah === '/lunas' || perintah === '/tolak' || perintah === '/acara') {
    // Admin asli tetap boleh walau sedang mode klien (uji).
    if (peran !== 'admin' && !asliAdmin) {
      await kirim(deps, pesan.chat.id, 'Perintah ini hanya untuk admin.');
      return { dibalas: true };
    }
    if (perintah === '/acara') {
      const daftar = await daftarAcaraAktif(deps.db);
      await kirim(deps, pesan.chat.id, teksAcaraAktif(daftar), daftar.length ? tombolAcaraAktif(daftar, deps.appUrl) : undefined);
      return { dibalas: true };
    }
    if (perintah === '/pesanan') {
      const daftar = await pesananMenunggu(deps.db);
      const tampil = daftar.slice(0, 10);
      await kirim(deps, pesan.chat.id,
        `<b>Pesanan menunggu (${daftar.length})</b>` +
        (daftar.length === 0 ? '\n\nTidak ada.' : daftar.length > tampil.length ? `\nMenampilkan ${tampil.length} terbaru.` : ''));
      for (const o of tampil) await kirimKartu(deps, pesan.chat.id, o);
      return { dibalas: true };
    }
    const kode = argumen.trim();
    if (!kode) {
      await kirim(deps, pesan.chat.id, `Format: <code>${perintah} NI-XXXXX</code>`);
      return { dibalas: true };
    }
    if (perintah === '/lunas') {
      const h = await tandaiLunas(deps.db, kode, pesan.from.id);
      if (!h.ok) {
        await kirim(deps, pesan.chat.id, `Gagal: ${esc(h.alasan)}`);
        return { dibalas: true };
      }
      await kirim(deps, pesan.chat.id, `Pesanan ${esc(kode)} ditandai <b>lunas</b>. Klien diberi tahu untuk mengirim data acara.`);
      await kabariKlienLunas(deps, kode, h.klienTgId);
      return { dibalas: true };
    }
    const h = await tandaiBatal(deps.db, kode, pesan.from.id);
    if (!h.ok) {
      await kirim(deps, pesan.chat.id, `Gagal: ${esc(h.alasan)}`);
      return { dibalas: true };
    }
    await kirim(deps, pesan.chat.id, `Pesanan ${esc(kode)} dibatalkan.`);
    await kabariPemesanBatal(deps, kode);
    return { dibalas: true };
  }

  if (perintah === '/bantuan' || perintah === '/help') {
    await kirim(deps, pesan.chat.id, BANTUAN[peran], 'menu');
    return { dibalas: true };
  }

  await kirim(deps, pesan.chat.id,
    'Perintah itu belum ada. Pilih lewat menu di bawah, atau kirim /bantuan.', 'menu');
  return { dibalas: true };
  return null;
}
