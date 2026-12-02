/* Validasi input form/JSON yang dipakai semua route handler.
   Aturan: kosong ≠ sah, panjang dibatasi, angka harus bilangan bulat positif. */

export type Hasil<T> = { ok: true; nilai: T } | { ok: false; galat: string };

export function teks(nilai: unknown, { nama, min = 1, maks = 120 }: { nama: string; min?: number; maks?: number }): Hasil<string> {
  const s = typeof nilai === 'string' ? nilai.trim() : '';
  if (s.length < min) return { ok: false, galat: `${nama} wajib diisi` };
  if (s.length > maks) return { ok: false, galat: `${nama} maksimal ${maks} karakter` };
  return { ok: true, nilai: s };
}

export function angka(nilai: unknown, { nama, min = 0, maks = 1000 }: { nama: string; min?: number; maks?: number }): Hasil<number> {
  const n = Number(nilai);
  if (!Number.isInteger(n)) return { ok: false, galat: `${nama} harus bilangan bulat` };
  if (n < min || n > maks) return { ok: false, galat: `${nama} harus antara ${min} dan ${maks}` };
  return { ok: true, nilai: n };
}

export function salah(nama: string): Hasil<string> {
  return { ok: false, galat: `kolom ${nama} tidak dikenal` };
}

/* Ambil beberapa kolom sekaligus; berhenti di galat pertama. */
export function ambilForm<T extends Record<string, unknown>>(fd: FormData, skema: { [K in keyof T]: (nilai: unknown) => Hasil<T[K]> }): Hasil<T> {
  const hasil: Record<string, unknown> = {};
  for (const [k, f] of Object.entries(skema)) {
    const h = (f as (v: unknown) => Hasil<unknown>)(fd.get(k));
    if (!h.ok) return { ok: false, galat: h.galat };
    hasil[k] = h.nilai;
  }
  return { ok: true, nilai: hasil as T };
}
