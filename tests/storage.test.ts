import { test } from 'node:test';
import assert from 'node:assert/strict';
import { unggahObjek } from '../lib/storage.ts';

process.env.NEXT_PUBLIC_SUPABASE_URL = 'https://contoh.supabase.co';
process.env.SUPABASE_SERVICE_ROLE_KEY = 'kunci-uji';

function tiruFetch(jawaban: Array<[number, string]>) {
  const panggilan: string[] = [];
  const asli = globalThis.fetch;
  globalThis.fetch = (async (url: string | URL) => {
    panggilan.push(String(url));
    const [status, isi] = jawaban.shift() ?? [500, ''];
    return new Response(isi, { status });
  }) as typeof fetch;
  return { panggilan, pulihkan: () => { globalThis.fetch = asli; } };
}

test('unggah membuat bucket bila belum ada lalu mencoba ulang', async () => {
  const f = tiruFetch([[400, '{"error":"Bucket not found"}'], [200, '{}'], [200, '{}']]);
  try {
    assert.equal(await unggahObjek('1/0/a.jpg', 'image/jpeg', new Uint8Array([1])), true);
    assert.deepEqual(f.panggilan.map((u) => u.replace('https://contoh.supabase.co/storage/v1', '')), [
      '/object/acara/1/0/a.jpg', '/bucket', '/object/acara/1/0/a.jpg',
    ]);
  } finally { f.pulihkan(); }
});

test('unggah tidak membuat bucket untuk kegagalan lain', async () => {
  const f = tiruFetch([[413, '{"error":"Payload too large"}']]);
  try {
    assert.equal(await unggahObjek('1/0/a.jpg', 'image/jpeg', new Uint8Array([1])), false);
    assert.equal(f.panggilan.length, 1);
  } finally { f.pulihkan(); }
});
