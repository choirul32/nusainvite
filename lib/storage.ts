import { pathBerkasSah } from './unggah.ts';

/* Akses Supabase Storage dari server (service role). Bucket `acara` privat: browser tidak
   pernah menerima tautan Supabase; berkas dialirkan lewat route kita (docs/ops/storage.md). */

const BUCKET = 'acara';

function konfig() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const kunci = process.env.SUPABASE_SERVICE_ROLE_KEY;
  return url && kunci ? { url, kunci } : null;
}

export const storageSiap = () => konfig() !== null;

/* Buat bucket privat bila belum ada (409 = sudah ada, dianggap berhasil). Batas 5 MB dan
   daftar MIME mengikuti docs/ops/storage.md; isi berkas tetap divalidasi di lib/unggah.ts. */
async function pastikanBucket(k: { url: string; kunci: string }): Promise<boolean> {
  const r = await fetch(`${k.url}/storage/v1/bucket`, {
    method: 'POST',
    headers: { authorization: `Bearer ${k.kunci}`, 'content-type': 'application/json' },
    body: JSON.stringify({
      id: BUCKET, name: BUCKET, public: false, file_size_limit: 5 * 1024 * 1024,
      allowed_mime_types: ['image/jpeg', 'image/png', 'image/webp', 'audio/mpeg', 'audio/mp4', 'audio/x-m4a', 'audio/ogg'],
    }),
  }).catch(() => null);
  if (!r) return false;
  if (r.ok) return true;
  const teks = await r.text().catch(() => '');
  return r.status === 409 || /already exists|Duplicate/i.test(teks);
}

export async function unggahObjek(path: string, tipe: string, isi: Uint8Array): Promise<boolean> {
  const k = konfig();
  if (!k) return false;
  const kirim = () => fetch(`${k.url}/storage/v1/object/${BUCKET}/${path}`, {
    method: 'POST',
    headers: { authorization: `Bearer ${k.kunci}`, 'content-type': tipe, 'x-upsert': 'false', 'cache-control': 'max-age=31536000' },
    body: isi as BodyInit,
  }).catch(() => null);
  let r = await kirim();
  if (r && !r.ok) {
    const teks = await r.text().catch(() => '');
    if (/bucket not found/i.test(teks) && (await pastikanBucket(k))) r = await kirim();
  }
  return Boolean(r?.ok);
}

export async function hapusObjek(path: string): Promise<boolean> {
  const k = konfig();
  if (!k) return false;
  const r = await fetch(`${k.url}/storage/v1/object/${BUCKET}/${path}`, {
    method: 'DELETE',
    headers: { authorization: `Bearer ${k.kunci}` },
  }).catch(() => null);
  return Boolean(r?.ok);
}

async function urlBertanda(path: string, detik: number): Promise<string | null> {
  const k = konfig();
  if (!k) return null;
  const r = await fetch(`${k.url}/storage/v1/object/sign/${BUCKET}/${path}`, {
    method: 'POST',
    headers: { authorization: `Bearer ${k.kunci}`, 'content-type': 'application/json' },
    body: JSON.stringify({ expiresIn: detik }),
  }).catch(() => null);
  const j = (await r?.json().catch(() => ({}))) as { signedURL?: string } | undefined;
  return j?.signedURL ? `${k.url}/storage/v1${j.signedURL}` : null;
}

/* Alirkan musik/foto ke browser. Tautan bertanda tangan dibuat per permintaan (60 dtk) dan tidak
   pernah dikirim ke klien. Header Range diteruskan supaya audio bisa di-seek / dimulai cepat. */
export async function alirkanBerkas(path: string, range: string | null): Promise<Response> {
  if (!pathBerkasSah(path)) return new Response('', { status: 404 });
  const tanda = await urlBertanda(path, 60);
  if (!tanda) return new Response('', { status: 404 });
  const r = await fetch(tanda, { headers: range ? { range } : {} }).catch(() => null);
  if (!r || (!r.ok && r.status !== 206)) return new Response('', { status: 404 });

  const h = new Headers({
    'content-type': r.headers.get('content-type') || 'application/octet-stream',
    'accept-ranges': 'bytes',
    'cache-control': 'private, max-age=3600',
    'x-content-type-options': 'nosniff',
  });
  for (const k of ['content-length', 'content-range']) {
    const v = r.headers.get(k);
    if (v) h.set(k, v);
  }
  return new Response(r.body, { status: r.status, headers: h });
}
