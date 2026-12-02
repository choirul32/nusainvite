/* Log terstruktur satu baris per aksi penting (mudah dibaca mesin/log collector).
   Jangan pernah menaruh nama tamu, token undangan, atau isi pesan di sini —
   cukup id acara, id aktor, dan hasil. */

export type Tingkat = 'info' | 'warn' | 'error';

export function catatLog(tingkat: Tingkat, aksi: string, data: Record<string, unknown> = {}): void {
  const baris = JSON.stringify({ waktu: new Date().toISOString(), tingkat, aksi, ...data });
  if (tingkat === 'error') console.error(baris);
  else if (tingkat === 'warn') console.warn(baris);
  else console.log(baris);
}
