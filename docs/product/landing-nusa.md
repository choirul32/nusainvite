# Landing page "Jelajah Nusa"

Keputusan grill 2026-12-24 (user). Cabang `feat/landing-jelajah-nusa`. Menggantikan beranda katalog di `app/(publik)/page.tsx`.

| Hal | Keputusan |
| --- | --- |
| Konsep | Template = pulau di kepulauan; scroll menggerakkan kapal, pulau bisa diketuk langsung |
| Visual | Laut toska cerah, pulau diorama, ilustrasi berlapis 2.5D (tanpa Three.js) |
| Judul | "Undangan yang bisa dimainkan tamumu." Bahasa santai, "kamu/kalian" |
| Pulau | Boarding Pass, Taman Sari, Poster Tur, Merangkai Buket, Galeri Seni, Pagelaran Wayang |
| Mockup HP | Poster/klip dulu; undangan asli (`/demo/<kode>`, iframe) dimuat saat diketuk. Di HP membesar jadi layar penuh + tombol kembali |
| Nama tamu | Pengunjung mengetik nama, demo memakainya |
| Peragaan | RSVP → QR contoh → HP petugas memindai → masuk daftar hadir. Simulasi, tidak menyimpan data |
| Katalog | 15 template + saringan di halaman yang sama; `/template` dialihkan ke bagian ini |
| Harga | Rp49.000 semua fitur, aktif 12 bulan; langkah pesan; tanya jawab |
| Kepercayaan | Demo nyata dan jawaban jujur. Dilarang testimoni atau angka pengguna karangan |
| Tindakan | "Coba undangannya" dulu, lalu pesan lewat bot Telegram |
| Logo | Baru, bertema Nusa (ganti `public/logo.svg`), user memilih kandidat |
| Skill | `design-taste-frontend` (sudah terpasang) |
| Rilis | Merge dan push ke `main` langsung bila tes lulus |

Syarat: terbaca tanpa animasi, `prefers-reduced-motion`, ringan di HP murah.

Pesaing yang dicek (Katsudoto, Viding, Paperless Post, Joy) tidak memuat undangan hidup di landing page.

Kode: `app/(publik)/page.tsx` + `app/(publik)/_landing/` (`isi.ts` teks, `rute.ts` hitungan peta, `coba.tsx` jendela coba, `hp.tsx` mockup).
Aset `public/landing/`: pulau dan kapal (Astrocade, gaya diorama A; kandidat di `marketing/sumber-template/landing/kandidat/`),
`hp-<kode>-1..3.webp` = tangkapan layar demo 375x780. Ambil ulang bila tampilan templatenya berubah.
Logo A (perahu layar): `app/_bersama/logo.ts`, dipakai favicon, ikon PWA, gambar Open Graph, dan `public/logo.svg`.
`/demo` boleh di-iframe situs sendiri; `?to=` mengganti nama tamu (template yang memakai data demo tanpa tamu mengabaikannya).

NEXT:
- [x] Aset, logo, izin iframe, halaman, tes (`tests/landing.test.ts`), uji headless 320/360/1024/1440 px (2026-12-24)
- [ ] Cek di HP Android dan iPhone (scroll peta, coba undangan layar penuh, tombol Kembali)
- [ ] Putuskan apakah landing page boleh diindeks Google: `robots` di `app/_bersama/dokumen.tsx` masih `noindex` untuk semua halaman
- [ ] Testimoni setelah ada klien sungguhan
