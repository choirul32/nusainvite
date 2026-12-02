import test from 'node:test';
import assert from 'node:assert/strict';
import { catatLog } from '../lib/log.ts';

function tangkap(fn: () => void, saluran: 'log' | 'warn' | 'error') {
  const asli = console[saluran];
  const baris: string[] = [];
  (console as unknown as Record<string, (...a: unknown[]) => void>)[saluran] = (...a: unknown[]) => { baris.push(String(a[0])); };
  try { fn(); } finally { (console as unknown as Record<string, unknown>)[saluran] = asli; }
  return baris;
}

test('log info keluar sebagai satu baris JSON dengan waktu, tingkat, aksi, data', () => {
  const [baris] = tangkap(() => catatLog('info', 'checkin', { projectId: 1, hasil: 'baru' }), 'log');
  const isi = JSON.parse(baris);
  assert.equal(isi.tingkat, 'info');
  assert.equal(isi.aksi, 'checkin');
  assert.equal(isi.projectId, 1);
  assert.match(isi.waktu, /^\d{4}-\d{2}-\d{2}T/);
  assert.ok(!baris.includes('\n'), 'satu baris saja');
});

test('log error memakai console.error, warn memakai console.warn', () => {
  assert.equal(tangkap(() => catatLog('error', 'gagal', {}), 'error').length, 1);
  assert.equal(tangkap(() => catatLog('warn', 'hati-hati', {}), 'warn').length, 1);
});
