import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { propsDemoBoarding } from '../app/(publik)/u/_template/boarding-pass/demo.ts';
import { contohProps, MUSIK_DEMO } from '../app/(publik)/u/_template/contoh.ts';
import { propsDemoDiorama } from '../app/(publik)/u/_template/diorama-kertas/demo.ts';
import { propsDemoGaleri } from '../app/(publik)/u/_template/galeri-seni/demo.ts';
import { propsDemoPoster } from '../app/(publik)/u/_template/poster-tur/demo.ts';
import { propsDemoPepadun } from '../app/(publik)/u/_template/lampung/demo.ts';
import { propsDemoMajalah } from '../app/(publik)/u/_template/sampul-majalah/demo.ts';
import { susunLayar } from '../app/(publik)/u/_template/layar.ts';

/* Data contoh dipakai pratinjau dashboard. Kalau data ini rusak, pratinjau menampilkan
   template yang salah tanpa ketahuan, jadi bentuknya dikunci di sini. */

test('data contoh lengkap menghasilkan semua layar', () => {
  const kunci = susunLayar(contohProps()).map((l) => l.kunci);
  assert.deepEqual(kunci, ['cover', 'mempelai', 'acara', 'hitung', 'kisah', 'galeri', 'amplop', 'rsvp', 'ucapan']);
});

test('contoh dengan nama tamu punya form RSVP; tanpa tamu tidak', () => {
  const dengan = contohProps({ tamu: true });
  assert.ok(dengan.tamu);
  assert.ok(dengan.aksiRsvp);
  assert.equal(dengan.bisaRsvp, true);

  const tanpa = contohProps({ tamu: false });
  assert.equal(tanpa.tamu, null);
  assert.equal(tanpa.aksiRsvp, null);
  assert.equal(tanpa.bisaRsvp, false);
});

test('contoh minim menyisakan layar inti + ucapan (tamu harus bisa menulis)', () => {
  const kunci = susunLayar(contohProps({ lengkap: false })).map((l) => l.kunci);
  /* 'ucapan' tetap muncul meski belum ada ucapan: tanpa itu undangan baru tidak akan
     pernah mendapat ucapan pertama. */
  assert.deepEqual(kunci, ['cover', 'mempelai', 'acara', 'hitung', 'rsvp', 'ucapan']);
});

test('contoh tanpa tamu & tanpa isi: layar ucapan tidak dipaksa muncul', () => {
  const kunci = susunLayar(contohProps({ lengkap: false, tamu: false })).map((l) => l.kunci);
  assert.ok(!kunci.includes('ucapan'));
});

test('waktu contoh selalu di masa depan sehingga hitung mundur muncul', () => {
  const p = contohProps();
  assert.ok(p.sesi.every((s) => new Date(s.mulai).getTime() > Date.now()));
  assert.ok(p.sesi.every((s) => s.waktuTeks.length > 0));
});

test('foto contoh memakai slot yang berbeda per kebutuhan', () => {
  const p = contohProps();
  assert.notEqual(p.tautan.foto('sampul'), p.tautan.foto('m1'));
  assert.notEqual(p.tautan.foto('galeri', 0), p.tautan.foto('galeri', 1));
});

test('semua demo memakai lagu demo yang sama, pratinjau dasbor tetap tanpa lagu', () => {
  for (const buat of [propsDemoBoarding, propsDemoDiorama, propsDemoGaleri, propsDemoPoster, propsDemoMajalah, propsDemoPepadun]) {
    assert.equal(buat().tautan.musik, MUSIK_DEMO);
  }
  assert.ok(existsSync(`public${MUSIK_DEMO}`));
  assert.equal(contohProps().tautan.musik, null);
});
