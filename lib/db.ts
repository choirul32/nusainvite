import postgres from 'postgres';

/* Antarmuka minimal supaya kode domain bisa diuji dengan PGlite (Postgres di memori)
   dan dijalankan di Supabase (Postgres lewat pooler). */
export type Db = { query<T = Record<string, unknown>>(sql: string, params?: unknown[]): Promise<T[]> };

/* Disimpan di globalThis: Next memuat modul ini sekali per bundle (route, page, action),
   sedangkan PGlite hanya boleh punya SATU instance per direktori data. */
const g = globalThis as unknown as { __db?: Promise<Db> };

/* DATABASE_URL diutamakan; POSTGRES_URL diisi otomatis oleh integrasi Supabase–Vercel
   (pooler transaksi, aman karena prepare: false). Parameter "supa" khusus Supavisor dibuang
   supaya tidak dikirim driver sebagai parameter sesi. */
export function urlDb(): string | undefined {
  const url = process.env.DATABASE_URL || process.env.SUPABASE_DB_URL || process.env.POSTGRES_URL;
  if (!url) return undefined;
  try {
    const u = new URL(url);
    u.searchParams.delete('supa');
    return u.toString();
  } catch {
    return url;
  }
}

export function dbSiap(): boolean {
  return Boolean(urlDb()) ||
    (process.env.ALLOW_PGLITE_DEV === '1' && process.env.NODE_ENV !== 'production');
}

export function getDb(): Promise<Db> {
  if (!g.__db) g.__db = buatKlien();
  return g.__db;
}

/* Kolom jsonb kadang datang sebagai objek (PGlite) dan kadang sebagai string JSON
   (driver postgres di Supabase lewat sql.unsafe). Fungsi ini menormalkan keduanya. */
export function bacaJson<T>(nilai: unknown): T | null {
  if (nilai == null) return null;
  if (typeof nilai === 'string') {
    try {
      return JSON.parse(nilai) as T;
    } catch {
      return null;
    }
  }
  if (typeof nilai === 'object') return nilai as T;
  return null;
}

type KlienSql = { unsafe(teks: string, params: never[]): PromiseLike<unknown>; end(o?: { timeout?: number }): Promise<void> };

/* Vercel (Fluid) membekukan instance di antara request; selama beku, pooler Supabase bisa
   memutus koneksi tanpa sepengetahuan driver. Query berikutnya lalu menunggu selamanya di
   koneksi mati (gejala: halaman undangan timeout 300 detik). Penangkalnya: batas waktu per
   query; kalau lewat, klien lama dibuang dan dibuat baru. Query baca diulang sekali,
   query tulis tidak (bisa saja sudah sampai ke server). */
export function klienTahanMacet(buat: () => KlienSql, batasMs = 8000): Db {
  let sql = buat();
  const jalankan = async (teks: string, params: unknown[]) => {
    const aktif = sql;
    let jam: ReturnType<typeof setTimeout> | undefined;
    try {
      return await Promise.race([
        Promise.resolve(aktif.unsafe(teks, params as never[])),
        new Promise<never>((_, tolak) => { jam = setTimeout(() => tolak(new GalatMacet()), batasMs); }),
      ]);
    } catch (e) {
      if (e instanceof GalatMacet && sql === aktif) {
        sql = buat();
        aktif.end({ timeout: 0 }).catch(() => undefined);
      }
      throw e;
    } finally {
      clearTimeout(jam);
    }
  };
  return {
    async query<T>(teks: string, params: unknown[] = []) {
      try {
        return (await jalankan(teks, params)) as T[];
      } catch (e) {
        if (e instanceof GalatMacet && /^\s*select\b/i.test(teks)) return (await jalankan(teks, params)) as T[];
        throw e;
      }
    },
  };
}

class GalatMacet extends Error {
  constructor() { super('Query database tidak menjawab; koneksi diganti'); }
}

async function buatKlien(): Promise<Db> {
  const url = urlDb();
  if (url) {
    return klienTahanMacet(() => postgres(url, { prepare: false, max: 3, idle_timeout: 20, connect_timeout: 5 }) as unknown as KlienSql);
  }

  /* Mode pengembangan tanpa Supabase: Postgres asli (PGlite, WASM) di .data/devdb.
     Dimatikan kecuali ALLOW_PGLITE_DEV=1 agar tidak pernah terpakai di produksi. */
  if (process.env.ALLOW_PGLITE_DEV === '1' && process.env.NODE_ENV !== 'production') {
    const { PGlite } = await import('@electric-sql/pglite');
    const fs = await import('node:fs');
    const path = await import('node:path');
    fs.mkdirSync('.data', { recursive: true });
    const pg = new PGlite('.data/devdb');
    const dir = path.join(process.cwd(), 'supabase', 'migrations');
    for (const f of fs.readdirSync(dir).filter((x) => x.endsWith('.sql')).sort()) {
      await pg.exec(fs.readFileSync(path.join(dir, f), 'utf8'));
    }
    return {
      async query<T>(teks: string, params: unknown[] = []) {
        return (await pg.query(teks, params as never[])).rows as T[];
      },
    };
  }

  throw new Error('DATABASE_URL belum diset (atau ALLOW_PGLITE_DEV=1 untuk database lokal)');
}
