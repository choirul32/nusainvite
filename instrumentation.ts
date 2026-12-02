export async function onRequestError(
  err: unknown,
  request: { path: string; method: string; headers: Record<string, string | string[] | undefined> },
  context: { routerKind: string; routePath: string; routeType: string },
) {
  const e = err as { message?: string; digest?: string; stack?: string } | undefined;
  const baris = JSON.stringify({
    waktu: new Date().toISOString(),
    tingkat: 'error',
    aksi: 'permintaan.gagal',
    jalur: request?.path,
    metode: request?.method,
    tipe: context?.routeType,
    digest: e?.digest,
    pesan: e?.message?.slice(0, 300),
  });
  console.error(baris);
}

/* Dipanggil sekali saat server start; berguna untuk memastikan hook error aktif. */
export async function register() {
  console.log(JSON.stringify({ waktu: new Date().toISOString(), tingkat: 'info', aksi: 'server.mulai', runtime: process.env.NEXT_RUNTIME || 'nodejs' }));
}
