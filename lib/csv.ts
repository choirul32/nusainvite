/* CSV kecil tanpa dependensi: cukup untuk daftar tamu (nama, kuota).
   Mendukung tanda kutip ganda dan koma di dalam nama. */

export function keCsv(baris: (string | number)[][]): string {
  const sel = (v: string | number) => {
    const s = String(v ?? '');
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  return baris.map((r) => r.map(sel).join(',')).join('\r\n') + '\r\n';
}

export function uraiCsv(teks: string): string[][] {
  const hasil: string[][] = [];
  let baris: string[] = [];
  let sel = '';
  let dalamKutip = false;

  for (let i = 0; i < teks.length; i++) {
    const c = teks[i];
    if (dalamKutip) {
      if (c === '"' && teks[i + 1] === '"') { sel += '"'; i++; }
      else if (c === '"') dalamKutip = false;
      else sel += c;
      continue;
    }
    if (c === '"') { dalamKutip = true; continue; }
    if (c === ',') { baris.push(sel.trim()); sel = ''; continue; }
    if (c === '\r') continue;
    if (c === '\n') { baris.push(sel.trim()); hasil.push(baris); baris = []; sel = ''; continue; }
    sel += c;
  }
  if (sel.length || baris.length) { baris.push(sel.trim()); hasil.push(baris); }
  return hasil.filter((r) => r.some((x) => x !== ''));
}

export type BarisTamu = { nama: string; kuota: number };
export type HasilImpor = { sah: BarisTamu[]; galat: { baris: number; pesan: string }[] };

/* Baris pertama dilewati kalau terlihat seperti judul kolom (nama/kuota). */
export function validasiTamuCsv(teks: string, maksBaris = 1000): HasilImpor {
  const semua = uraiCsv(teks);
  const mulai = semua.length && /^(nama|name)$/i.test(semua[0][0] || '') ? 1 : 0;
  const sah: BarisTamu[] = [];
  const galat: { baris: number; pesan: string }[] = [];

  for (let i = mulai; i < semua.length; i++) {
    const [namaMentah = '', kuotaMentah = '1'] = semua[i];
    const nama = namaMentah.trim();
    const kuota = Number(kuotaMentah || 1);
    if (!nama) { galat.push({ baris: i + 1, pesan: 'nama kosong' }); continue; }
    if (nama.length > 120) { galat.push({ baris: i + 1, pesan: 'nama terlalu panjang' }); continue; }
    if (!Number.isInteger(kuota) || kuota < 1 || kuota > 20) { galat.push({ baris: i + 1, pesan: 'kuota harus 1–20' }); continue; }
    if (sah.length >= maksBaris) { galat.push({ baris: i + 1, pesan: `maksimal ${maksBaris} baris` }); break; }
    sah.push({ nama, kuota });
  }
  return { sah, galat };
}
