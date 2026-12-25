import type { BotDeps, Pesan } from './inti.ts';
import {
  BANTUAN, esc, kabariKlienLunas, kabariPemesanBatal, keAdmin, kirim, kirimFoto, kirimInstruksiBayar,
  kirimKartu,
} from'./inti.ts';
import type { Db } from '../db';




import {
  type OpsiNotif,
} from'../opsi-notif.ts';


import {
  type PeranMenu,
} from'../menu.ts';







import {
  daftarAcaraAktif, teksAcaraAktif, tombolAcaraAktif,
} from'../acara-aktif.ts';
import {
  daftarTemplate, buatPesanan, pesananAktif, pesananMenunggu, tandaiLunas, tandaiBatal, cariTemplate,
  batalOlehPemesan, type Pesanan,
} from'../pesanan.ts';
import {
  T, kb, KB_DIBATALKAN, TEKS_MINTA_BUKTI, TEKS_TANYA, teksStatus, kbStatus, teksKartuPaket, kbKartuPaket,
  teksRingkasan, kbRingkasan, teksDibatalkan, infoBayar, simpanPengaturan,
} from'../jualan.ts';

/** Kartu desain per halaman di /template. */
const PER_HALAMAN = 5;

export async function perintahDua(k: { deps: BotDeps; pesan: Pesan; peran: PeranMenu; perintah: string; argumen: string; nama?: string; asliAdmin?: boolean; teksPerintah?: string }) {
  const { deps, pesan, peran, perintah, argumen, nama, asliAdmin = false, teksPerintah = '' } = k;
  if (perintah === '/template') {
    // Satu kartu per paket: foto (kalau ada) + poin isi + tombol Lihat contoh / Pilih ini.
    const ts = await daftarTemplate(deps.db);
    if (!ts.length) {
      await kirim(deps, pesan.chat.id, 'Paket sedang disiapkan. Ketuk 💬 Tanya admin untuk info harga.', kb([T.tanya, T.menu]));
      return { dibalas: true };
    }
    /* Tautan "Pesan desain ini" di web membawa kodenya: cukup satu kartu. Selain itu per halaman, karena desainnya
       puluhan dan Telegram membatasi jumlah pesan. */
    const dipilih = ts.find((t) => t.kode === argumen.toLowerCase());
    const halaman = Math.ceil(ts.length / PER_HALAMAN);
    const ke = Math.min(halaman, Math.max(1, Number.parseInt(argumen, 10) || 1));
    for (const t of dipilih ? [dipilih] : ts.slice((ke - 1) * PER_HALAMAN, ke * PER_HALAMAN)) {
      if (t.gambar_url) await kirimFoto(deps, pesan.chat.id, t.gambar_url, teksKartuPaket(t), kbKartuPaket(t));
      else await kirim(deps, pesan.chat.id, teksKartuPaket(t), kbKartuPaket(t));
    }
    const web = /^https:/.test(deps.appUrl) ? [{ text: '🖼 Lihat semua gambarnya di web', url: `${deps.appUrl.replace(/\/+$/, '')}/#katalog` }] : [];
    const lanjut = dipilih ? [{ text: 'Desain lainnya', callback_data: 'menu:/template 1' }]
      : ke < halaman ? [{ text: `Desain berikutnya (${ke + 1} dari ${halaman})`, callback_data: `menu:/template ${ke + 1}` }] : [];
    await kirim(deps, pesan.chat.id, 'Masih ragu? Tanya admin dulu juga boleh 🙂', kb(lanjut, web, [T.tanya, T.menu]));
    return { dibalas: true };
  }

  if (perintah === '/contoh') {
    const ts = (await daftarTemplate(deps.db)).filter((t) => t.demo_url).slice(0, 30);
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
    /* Satu pesan Telegram paling banyak 4096 karakter. */
    const baris = ts.map((t) => `• <code>${esc(t.kode)}</code> · demo ${t.demo_url ? '✅' : '—'} · poin ${t.poin ? '✅' : '—'} · foto ${t.gambar_url ? '✅' : '—'}`);
    for (let i = 0; i < baris.length; i += 30) await kirim(deps, pesan.chat.id, `<b>Paket</b>${i ? ' (lanjutan)' : ''}\n${baris.slice(i, i + 30).join('\n')}`, null);
    await kirim(deps, pesan.chat.id,
      'Contoh:\n<code>/setpaket boarding-pass demo https://…/rani-dimas/to/token</code>\n' +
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
