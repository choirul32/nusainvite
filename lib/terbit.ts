import type { Db } from './db.ts';
import { ambilAcara, terbitkan, type HasilSimpan } from './acara.ts';
import { hapusObjek } from './storage.ts';
import { pathMusikSah } from './unggah.ts';

/* Terbitkan lalu hapus berkas musik versi terbit sebelumnya bila sudah tidak dipakai —
   kalau tidak, tiap ganti lagu meninggalkan objek yatim di storage. Dipakai dashboard dan bot. */
export async function terbitkanDanSapuMusik(
  db: Db,
  projectId: number,
  hapus: (path: string) => Promise<boolean> = hapusObjek,
): Promise<HasilSimpan> {
  const sebelum = (await ambilAcara(db, projectId))?.terbit?.musik_path ?? null;
  const h = await terbitkan(db, projectId);
  if (h.ok && sebelum && pathMusikSah(sebelum)) {
    const kini = (await ambilAcara(db, projectId))?.terbit?.musik_path ?? null;
    if (kini !== sebelum) await hapus(sebelum).catch(() => false);
  }
  return h;
}
