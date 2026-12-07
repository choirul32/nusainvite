> **Dokumen arsip.** Disimpan untuk jejak keputusan; isinya sudah digantikan.
> Yang berlaku sekarang: `docs/product/keputusan-v2.md` (produk),
> `docs/engineering/rencana-v3.md` (urutan kerja), `checklist.md` (kesiapan).

# Kebutuhan data halaman undangan

Disusun 3 Desember 2026 berdasarkan kode saat ini (`app/u/[token]/page.tsx`, `lib/undangan.ts`, `lib/acara.ts`, `supabase/migrations/`) dan `docs/prd.md`.

**Keterangan status**
- ✅ sudah ada
- 🟡 masuk PRD MVP, belum dibuat
- ⬜ fitur umum undangan Indonesia, di luar MVP (opsional)

## 1. Mempelai

| Field | Status | Catatan |
|---|---|---|
| Nama panggilan mempelai 1 & 2 | ✅ | `nama1`, `nama2` di `draft_config` |
| Nama lengkap mempelai (dengan gelar) | ⬜ | Untuk bagian "Mempelai" |
| Urutan anak ("Putra pertama dari…") | ⬜ | |
| Nama ayah & ibu masing-masing | ⬜ | Hampir selalu ada di undangan Indonesia |
| Foto masing-masing mempelai | 🟡 | PRD F1 menyebut "foto" |
| Akun Instagram mempelai | ⬜ | |

## 2. Sampul (cover) & pembuka

| Field | Status | Catatan |
|---|---|---|
| Nama tamu ("Kepada Yth.") | ✅ | Tabel `guests` |
| Foto sampul / foto utama | 🟡 | Termasuk "foto" di F1 |
| Tanggal utama (save the date) | ✅ | Turunan dari sesi paling awal |
| Kutipan pembuka (ayat/quote) + sumber | ⬜ | Contoh: QS Ar-Rum 21 |
| Salam pembuka & kalimat pengantar | ⬜ | Teks bawaan yang bisa diedit |
| Tombol "Buka undangan" | 🟡 | F4: tombol alternatif selain geser |

## 3. Acara (per sesi)

| Field | Status | Catatan |
|---|---|---|
| Nama sesi (Akad, Resepsi, dll.) | ✅ | `event_sessions.nama` |
| Waktu mulai + zona waktu | ✅ | `mulai`, `zona` |
| Waktu selesai / "s.d. selesai" | ⬜ | Perlu kolom `selesai` |
| Nama tempat (gedung/masjid) | 🟡 | Sekarang digabung dalam satu teks `lokasi` |
| Alamat lengkap | 🟡 | Sebaiknya dipisah dari nama tempat |
| Link Google Maps | 🟡 | `peta` ada di tipe `KonfigurasiAcara` (`lib/acara.ts:5`) tapi belum disimpan/tampil; sebaiknya per sesi |
| Tombol "Simpan ke kalender" (.ics / Google Calendar) | ⬜ | Dari data sesi, tanpa field baru |
| Hitung mundur | ⬜ | Dari data sesi, tanpa field baru |
| Dress code | ⬜ | |
| Sesi khusus kategori tamu tertentu | ⬜ | Contoh: akad hanya keluarga. Sekarang semua tamu melihat semua sesi |

## 4. RSVP & boarding pass

| Field | Status | Catatan |
|---|---|---|
| Hadir/tidak per sesi | ✅ | |
| Jumlah orang (≤ kuota) | ✅ | |
| Batas ubah RSVP | ✅ | `batas_rsvp` |
| QR boarding pass | ✅ | |
| Kategori tamu tampil di boarding pass (VIP, Keluarga) | ⬜ | Data sudah ada, belum ditampilkan |
| Nomor kursi/meja ("Seat") | ⬜ | Cocok dengan konsep boarding pass |

## 5. Konten tambahan

| Field | Status | Catatan |
|---|---|---|
| Galeri foto (prewedding) | ⬜ | Supabase Storage; jaga halaman < 3 MB |
| Video (link YouTube) | ⬜ | |
| Kisah cinta (timeline: tahun + cerita) | ⬜ | |
| Musik latar + tombol mute | ✅ | Diunggah pemilik di dashboard › Acara › Musik latar (MP3/M4A/OGG, maks 4 MB). Mulai setelah tamu menekan Buka; `preload=none` supaya halaman tetap ringan |
| Ucapan & doa dari tamu | ⬜ | PRD: ditunda |
| Amplop digital: bank, no. rekening, atas nama, QRIS | ⬜ | Sangat umum di Indonesia |
| Alamat kirim kado | ⬜ | |
| Live streaming (link) | ⬜ | |
| Protokol / catatan untuk tamu | ⬜ | |
| Ucapan penutup + "Kami yang berbahagia" | ⬜ | |
| Turut mengundang | ⬜ | |

## 6. Meta & teknis

| Field | Status | Catatan |
|---|---|---|
| Judul halaman & preview link WA/Telegram (OG title + gambar) | ⬜ | Penting karena link dibagikan lewat chat |
| Tema/template | ✅ | `templates`, `projects.template_id` |
| Bahasa (ID/EN) | ⬜ | |
| Pemberitahuan privasi | ✅ | |

## Prioritas

1. **Lengkapi PRD MVP (🟡):** foto sampul + foto mempelai, peta, tombol buka undangan.
2. **Murah, nilai tinggi:** nama orang tua, kutipan pembuka, tempat dipisah dari alamat, waktu selesai, simpan ke kalender, hitung mundur, OG preview. Sebagian besar cukup jadi field di `draft_config` (jsonb); hanya `selesai`, `tempat`, `peta` per sesi yang butuh kolom baru di `event_sessions`.
3. **Fase berikutnya:** amplop digital, galeri, musik, kisah cinta, ucapan.
