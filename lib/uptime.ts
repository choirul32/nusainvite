/* Penilaian hasil ping /api/health (dipakai scripts/uptime.ts dan tesnya). */

export type HasilCek = { sehat: boolean; status: number | null; alasan: string };

export function putusanUptime(status: number | null, isi: string | null): HasilCek {
  if (status === null) return { sehat: false, status: null, alasan: 'tidak bisa dihubungi' };
  if (status !== 200) return { sehat: false, status, alasan: `HTTP ${status}` };
  try {
    const j = JSON.parse(isi || '{}');
    if (j?.ok === true) return { sehat: true, status, alasan: 'ok' };
    return { sehat: false, status, alasan: 'badan /api/health tidak menyatakan ok' };
  } catch {
    return { sehat: false, status, alasan: 'badan bukan JSON' };
  }
}
