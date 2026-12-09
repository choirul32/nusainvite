/* Aturan pemilihan berkas untuk form unggah dashboard — murni, tanpa React dan tanpa DOM,
   supaya bisa diuji langsung dengan `node --test`.

   Yang diputuskan di sini: boleh/tidaknya berkas dipakai, dan ringkasan ukuran yang
   ditampilkan setelah foto dikecilkan. Pengecilan foto sendiri memakai canvas di
   app/_komponen/PemilihBerkas.tsx; hasilnya (blob) diteruskan ke fungsi di sini. */

export type JenisBerkas = 'gambar' | 'audio' | 'berkas';

export type KeputusanBerkas =
  | { ok: true; keterangan: string; kecil: boolean }
  | { ok: false; pesan: string };

export function ukuranTerbaca(byte: number): string {
  if (!Number.isFinite(byte) || byte <= 0) return '0 KB';
  return byte >= 1_000_000
    ? `${(byte / 1_000_000).toFixed(2)} MB`
    : `${Math.max(1, Math.round(byte / 1000))} KB`;
}

/* Keterangan ukuran setelah diproses. `asli` dipakai untuk menunjukkan berapa banyak
   foto dikecilkan, yang penting bagi admin yang mengunggah foto kamera 5–10 MB. */
export function keteranganUkuran(ukuran: number, asli: number): string {
  if (asli > ukuran * 1.05) return `${ukuranTerbaca(ukuran)} (dikecilkan dari ${ukuranTerbaca(asli)})`;
  return ukuranTerbaca(ukuran);
}

/** Apakah berkas lolos batas jenis dan ukuran. Dipakai sebelum menyentuh jaringan. */
export function periksaBerkas(
  input: { jenis: JenisBerkas; tipe: string; ukuran: number; nama: string; maksByte?: number },
): KeputusanBerkas {
  const { jenis, tipe, ukuran, nama, maksByte } = input;

  if (!String(nama || '').trim()) return { ok: false, pesan: 'Berkas tidak punya nama' };
  if (ukuran <= 0) return { ok: false, pesan: 'Berkas kosong' };

  if (jenis === 'gambar' && !/^image\/(jpeg|png|webp)$/.test(tipe)) {
    return { ok: false, pesan: 'Pilih berkas gambar (JPG, PNG, atau WebP).' };
  }
  if (jenis === 'audio' && !/^audio\/(mpeg|mp4|ogg)$/.test(tipe)) {
    return { ok: false, pesan: 'Pilih berkas musik (MP3, M4A, atau OGG).' };
  }
  if (maksByte && ukuran > maksByte) {
    return { ok: false, pesan: `Berkas ${ukuranTerbaca(ukuran)} melebihi batas ${ukuranTerbaca(maksByte)}.` };
  }
  return { ok: true, keterangan: keteranganUkuran(ukuran, ukuran), kecil: false };
}

/** Hasil setelah foto dikecilkan: dipakai untuk memutuskan apakah masih layak dikirim. */
export function periksaHasilKecil(
  input: { ukuran: number; asli: number; maksByte?: number },
): KeputusanBerkas {
  const { ukuran, asli, maksByte } = input;
  if (maksByte && ukuran > maksByte) {
    return {
      ok: false,
      pesan: `Masih ${ukuranTerbaca(ukuran)} setelah dikecilkan (batas ${ukuranTerbaca(maksByte)}). Coba foto lain.`,
    };
  }
  return {
    ok: true,
    keterangan: keteranganUkuran(ukuran, asli),
    kecil: asli > ukuran * 1.05,
  };
}
