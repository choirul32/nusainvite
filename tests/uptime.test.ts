import test from 'node:test';
import assert from 'node:assert/strict';
import { putusanUptime } from '../lib/uptime.ts';

test('sehat hanya bila 200 dan badan ok:true', () => {
  assert.equal(putusanUptime(200, '{"ok":true}').sehat, true);
  assert.equal(putusanUptime(200, '{"ok":false}').sehat, false);
  assert.equal(putusanUptime(500, '{"ok":true}').sehat, false);
  assert.equal(putusanUptime(200, 'bukan json').sehat, false);
  assert.equal(putusanUptime(null, null).sehat, false);
});

test('alasan menyebut status yang diterima', () => {
  assert.match(putusanUptime(502, '').alasan, /502/);
  assert.match(putusanUptime(null, null).alasan, /dihubungi/);
});
