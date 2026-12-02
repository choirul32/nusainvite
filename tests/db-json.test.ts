import test from 'node:test';
import assert from 'node:assert/strict';
import { bacaJson } from '../lib/db.ts';

/* Driver postgres (Supabase) mengembalikan jsonb sebagai string, sedangkan PGlite
   mengembalikan objek. bacaJson menormalkan keduanya. */

test('bacaJson menerima objek (PGlite)', () => {
  assert.deepEqual(bacaJson<{ a: number }>({ a: 1 }), { a: 1 });
});

test('bacaJson mem-parse string JSON (driver postgres)', () => {
  assert.deepEqual(bacaJson<{ nama1: string }>('{"nama1":"Rani"}'), { nama1: 'Rani' });
  assert.deepEqual(bacaJson<{ a: number[] }>('[1,2]'), [1, 2]);
});

test('bacaJson mengembalikan null untuk kosong atau rusak', () => {
  assert.equal(bacaJson(null), null);
  assert.equal(bacaJson(undefined), null);
  assert.equal(bacaJson('bukan json'), null);
  assert.equal(bacaJson(42), null);
});
