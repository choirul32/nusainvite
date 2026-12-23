/** Tautan bot Telegram; `kode` langsung memilih desainnya. Dipakai komponen server dan klien. */
export const tautanPesan = (bot: string, kode?: string) => `https://t.me/${bot}${kode ? `?start=pesan-${kode}` : ''}`;
