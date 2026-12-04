import type { Db } from '../lib/db.ts';
import { hashDraft } from '../lib/persetujuan.ts';

/* Tes lama yang hanya menguji penerbitan: isi persetujuan klien seolah sudah disetujui. */
export async function setujuiDraft(db: Db, projectId: number) {
  await db.query(`update projects set setuju_hash = $2, setuju_pada = now() where id = $1`, [projectId, await hashDraft(db, projectId)]);
}
