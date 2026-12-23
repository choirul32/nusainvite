import type { Db } from './db.ts';
import { ambilAcara, terbitkan, type HasilSimpan, type KonfigurasiAcara } from './acara.ts';
import { hapusObjek } from './storage.ts';
import { pathBerkasSah } from './unggah.ts';

/* Berkas storage (musik, foto tunggal termasuk QRIS, dan galeri) yang dipakai sebuah konfigurasi. */
const berkasDipakai = (k?: KonfigurasiAcara | null): Set<string> =>
  new Set(
    [k?.musik_path, k?.foto_sampul, k?.foto_mempelai1, k?.foto_mempelai2, k?.potong_mempelai1, k?.potong_mempelai2, k?.qris_path, ...(k?.galeri ?? [])]
      .filter(pathBerkasSah),
  );

/* Terbitkan lalu hapus berkas versi terbit sebelumnya yang sudah tidak dipakai (musik lama,
   foto yang dibuang) — kalau tidak, tiap perubahan meninggalkan objek yatim di storage.
   Dipakai dashboard dan bot. */
export async function terbitkanDanSapuMusik(
  db: Db,
  projectId: number,
  hapus: (path: string) => Promise<boolean> = hapusObjek,
  opsi: { olehAdmin?: boolean } = {},
): Promise<HasilSimpan> {
  const sebelum = berkasDipakai((await ambilAcara(db, projectId))?.terbit);
  const h = await terbitkan(db, projectId, opsi);
  if (h.ok && sebelum.size) {
    const kini = berkasDipakai((await ambilAcara(db, projectId))?.terbit);
    for (const p of sebelum) if (!kini.has(p)) await hapus(p).catch(() => false);
  }
  return h;
}
