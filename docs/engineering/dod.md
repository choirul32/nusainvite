# Definisi Selesai (Definition of Done)

Sebuah item checklist baru boleh DONE kalau:
1. Kode ada di repo dan sudah di-commit.
2. Ada tes otomatis yang gagal sebelum perubahan dan lulus sesudahnya (untuk logika), atau bukti uji manual bertanggal (untuk hal yang tidak bisa diotomasi).
3. `npm test`, `npx tsc --noEmit`, dan `npm run build` lulus.
4. Tidak menambah dependensi tanpa alasan tertulis.
5. Dokumentasi terkait diperbarui (docs/ atau komentar di kode).
6. Tidak meninggalkan rahasia di repo (`.env.local` di-ignore).

Pengecualian: item yang bergantung pada akun pihak ketiga boleh DONE untuk bagian kode, dengan catatan eksplisit apa yang belum diverifikasi.
