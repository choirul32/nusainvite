# Notifikasi Discord

Diperbarui: 7 Des 2026 · status: **belum ada kode Discord di repo**

Saat ini satu-satunya jalur notifikasi adalah Telegram (`lib/notifikasi.ts` → `kirimPesan`).
Tidak ada integrasi Discord, baik webhook masuk maupun keluar.

## Yang bisa dimaksud "sinkron dengan Discord"

Ada tiga hal berbeda yang sering disebut "sinkron", dan biayanya sangat berbeda:

| Kebutuhan | Izin yang dibutuhkan | Kerja |
| --- | --- | --- |
| Admin dapat notifikasi (RSVP baru, order masuk, klien setuju/revisi) di kanal Discord | Webhook URL kanal | Kecil — satu fungsi kirim HTTP + env |
| Riwayat perubahan repo (commit, PR, deploy) tampil di Discord | Webhook + integrasi GitHub | Nol kode — cukup atur di GitHub/Discord |
| Percakapan bot Telegram ikut tercatat di Discord (dua arah) | Bot Discord + gateway | Besar — dua sistem pesan harus dipetakan, termasuk identitas dan hak akses |

Kalimat "biar update" paling dekat ke baris **pertama**: admin ingin tahu ada aktivitas baru
tanpa membuka dashboard.

## Rekomendasi: webhook keluar satu arah (tanpa bot Discord)

Alasan:
- Satu arah (aplikasi → Discord) tidak butuh bot, gateway, atau izin OAuth. Tidak ada
  permukaan serang baru yang berarti.
- Kegagalan Discord tidak boleh menggagalkan alur utama. Pola `beriTahu()` sudah menelan
  error, jadi tinggal mengikuti pola yang sama.
- Kalau nanti ingin dua arah (balas dari Discord), webhook ini tetap berguna sebagai log;
  menambah bot Discord nanti tidak membuang pekerjaan ini.

### Langkah

1. Di Discord: **Server Settings → Integrations → Webhooks → New Webhook**, pilih kanal,
   salin URL.
2. Simpan di env server (bukan `NEXT_PUBLIC_*`):
   ```
   DISCORD_WEBHOOK_URL=https://discord.com/api/webhooks/<id>/<token>
   ```
3. Buat `lib/discord.ts` dengan satu fungsi, pola sama seperti `beriTahuAdmin` di fase 3.3:

   ```ts
   import { catatLog } from './log.ts';

   /* Kirim satu pesan ke kanal Discord. Tidak pernah menggagalkan alur utama:
      URL kosong atau Discord menolak hanya dicatat. */
   export async function kirimDiscord(
     teks: string,
     opsi: { fetchImpl?: typeof fetch; username?: string } = {},
   ): Promise<boolean> {
     const url = process.env.DISCORD_WEBHOOK_URL;
     if (!url) return false;
     const kirim = opsi.fetchImpl ?? fetch;
     try {
       const r = await kirim(url, {
         method: 'POST',
         headers: { 'content-type': 'application/json' },
         body: JSON.stringify({
           content: teks.slice(0, 1900),               // batas Discord 2000 karakter
           username: opsi.username || 'Nusainvite',
           allowed_mentions: { parse: [] },            // jangan pernah ping @everyone
         }),
       });
       if (!r.ok) catatLog('warn', 'discord.tolak', { status: r.status });
       return r.ok;
     } catch {
       return false;
     }
   }
   ```

4. Panggil di tempat yang sudah memanggil `beriTahu`/`beriTahuAdmin` (RSVP, order lunas,
   pratinjau disetujui). Contoh di `app/api/rsvp/route.ts`, setelah `beriTahu`:

   ```ts
   await kirimDiscord(pesan);   // pesan yang sama, sudah berupa teks biasa
   ```

5. Tambahkan tes `tests/discord.test.ts`: URL kosong → `false` tanpa memanggil `fetch`;
   `fetchImpl` tiruan menerima `content` terpotong ≤ 1900; respons 400 → `false` dan log.

### Batasan penting

- **Batas laju**: Discord membatasi ±30 pesan/menit per webhook. Acara 200 tamu bisa
  menghasilkan lonjakan RSVP. Aman untuk sekarang, tapi kalau nanti ramai, gabungkan
  notifikasi (misal satu pesan "5 RSVP baru") atau kirim ringkasan tiap 5 menit.
- **Bukan tempat data pribadi**: webhook Discord tidak bisa dihapus per pesan, dan isi kanal
  terbaca siapa pun yang punya akses kanal itu. Kirim nama tamu saja, jangan nomor WA atau
  isi amplop.
- **Webhook bocor = siapa pun bisa menulis ke kanal.** Rotasi URL lewat Discord bila bocor.
- Notifikasi ini **tidak menggantikan** Telegram: bot klien tetap di Telegram (keputusan
  `docs/product/keputusan-v2.md` #26).

## Kalau yang dimaksud "sinkron" adalah dua arah

Itu projek terpisah, bukan tempelan. Yang harus diputuskan lebih dulu:

1. Identitas: siapa di Discord yang dianggap admin? Perlu map `discord_user_id` → `admin_users`.
2. Sumber kebenaran pesan: Telegram, Discord, atau keduanya? Dua arah berarti setiap pesan
   perlu `ref` ke pesan asal, mirip tabel `relay_pesan` yang sudah ada untuk relay Telegram.
3. Hak akses: perintah tulis (verifikasi bayar, terbitkan) hanya boleh dari admin, jadi
   Discord butuh pemeriksaan peran yang setara `sesiAdminBaru()`.

Kalau nanti dibutuhkan, mulai dari bagian 1 dan 3 dengan bot Discord minimal (`discord.js`
atau `@discordjs/rest`), dan tetap biarkan dashboard web sebagai satu-satunya jalur tulis.

## Alternatif tanpa Discord

Kalau tujuannya hanya "biar update", pertimbangkan yang lebih murah dulu:

| Cara | Cocok untuk |
| --- | --- |
| Notifikasi Telegram ke admin (sudah direncanakan fase 3.3) | Admin tunggal, satu kanal pribadi |
| Ringkasan harian email | Tim yang tidak hidup di chat |
| Dashboard `/dasbor` dengan angka belum lunas | Cek manual saat kerja |

Yang paling murah dan sudah ada polanya adalah Telegram. Discord masuk akal kalau timnya
sudah memang bekerja di Discord.
