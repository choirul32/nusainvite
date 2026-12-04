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

async function buatKlien(): Promise<Db> {
  const url = urlDb();
  if (url) {
    const sql = postgres(url, { prepare: false, max: 1, idle_timeout: 20 });
    return {
      async query<T>(teks: string, params: unknown[] = []) {
        return (await sql.unsafe(teks, params as never[])) as unknown as T[];
      },
    };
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
