/* Pencocokan nama tamu untuk tautan ramah /{slug}?to=budi.
   Tidak menyimpan alias di database: kunci diturunkan dari nama saat diminta,
   jadi tidak perlu migrasi dan data lama langsung ikut. */

export type TamuBernama = { id: string; nama: string; token: string };

export function kunciNama(nama: string): string {
  return String(nama ?? '')
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);
}

const bagianNama = (nama: string): string[] =>
  String(nama ?? '')
    .split(/[^A-Za-z0-9]+/)
    .map(kunciNama)
    .filter((b) => b.length >= 2);

/* Nama lengkap diprioritaskan. Nama depan hanya dipakai bila tepat satu tamu
   yang cocok — dua "Budi" tidak boleh membuka data tamu yang salah. */
export function cocokTamu(daftar: TamuBernama[], kode: string): TamuBernama | null {
  const kunci = kunciNama(decodeURIComponent(String(kode ?? '')));
  if (kunci.length < 2) return null;

  const penuh = daftar.filter((t) => kunciNama(t.nama) === kunci);
  if (penuh.length === 1) return penuh[0];
  if (penuh.length > 1) return null;

  const bagian = daftar.filter((t) => bagianNama(t.nama).includes(kunci));
  return bagian.length === 1 ? bagian[0] : null;
}
