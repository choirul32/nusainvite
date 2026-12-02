import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { daftarCadangan } from '../lib/status.ts';

test('cadangan terbaru dipilih dan ukurannya diformat', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'cad-'));
  fs.writeFileSync(path.join(dir, 'lama.json.gz'), Buffer.alloc(1024));
  const baru = path.join(dir, 'baru.json.gz');
  fs.writeFileSync(baru, Buffer.alloc(2 * 1048576));
  const t = Date.now() / 1000 + 10;
  fs.utimesSync(baru, t, t);

  const info = daftarCadangan(dir);
  assert.equal(info?.berkas, 'baru.json.gz');
  assert.match(info?.ukuran || '', /MB/);
});

test('direktori kosong atau tidak ada menghasilkan null', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'cad-'));
  assert.equal(daftarCadangan(dir), null);
  assert.equal(daftarCadangan(path.join(dir, 'tidak-ada')), null);
});
