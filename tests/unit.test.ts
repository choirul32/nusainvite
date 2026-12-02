import test from 'node:test';
import assert from 'node:assert/strict';
import { uraiCsv, keCsv, validasiTamuCsv } from '../lib/csv.ts';
import { PembatasLaju } from '../lib/rate-limit.ts';
import { pecahPesan, kirimPesan } from '../lib/telegram-api.ts';
import { teks, angka } from '../lib/validasi.ts';
import { pesanUntukRsvp } from '../lib/notifikasi.ts';

test('CSV: nama berkoma dan berkuotasi dipertahankan', () => {
  const csv = keCsv([['nama', 'kuota'], ['Budi, S.Pd', 2], ['Ani "Nia"', 1]]);
  const balik = uraiCsv(csv);
  assert.deepEqual(balik[1], ['Budi, S.Pd', '2']);
  assert.deepEqual(balik[2], ['Ani "Nia"', '1']);
});

test('CSV: baris rusak dilaporkan dengan nomor baris', () => {
  const { sah, galat } = validasiTamuCsv('nama,kuota\nBudi,2\n,1\nSari,0\nAni,3');
  assert.equal(sah.length, 2);
  assert.equal(galat.length, 2);
  assert.equal(galat[0].baris, 3);
  assert.match(galat[1].pesan, /kuota/);
});

test('rate limit: batas habis lalu pulih setelah jendela', () => {
  const p = new PembatasLaju({ batas: 2, jendelaMs: 50 });
  assert.equal(p.coba('a').boleh, true);
  assert.equal(p.coba('a').boleh, true);
  const ke3 = p.coba('a');
  assert.equal(ke3.boleh, false);
  assert.ok(ke3.detikTunggu >= 0);
  return new Promise<void>((selesai) => setTimeout(() => {
    assert.equal(p.coba('a').boleh, true);
    selesai();
  }, 60));
});

test('pesan panjang dipecah di bawah 4096 karakter', () => {
  const teks = Array.from({ length: 400 }, (_, i) => `baris ${i} ` + 'x'.repeat(20)).join('\n');
  const bagian = pecahPesan(teks);
  assert.ok(bagian.length > 1);
  assert.ok(bagian.every((b) => b.length <= 4000));
  assert.equal(bagian.join('\n').replace(/\n+/g, '\n'), teks.replace(/\n+/g, '\n'));
});

test('kirimPesan menghormati 429 retry_after lalu berhasil', async () => {
  let panggilan = 0;
  const fetchImpl = (async () => {
    panggilan++;
    if (panggilan === 1) {
      return { status: 429, json: async () => ({ ok: false, parameters: { retry_after: 0 } }) } as never;
    }
    return { status: 200, json: async () => ({ ok: true }) } as never;
  }) as never;
  const r = await kirimPesan('1:x', { chat_id: 1, text: 'hai' }, { fetchImpl, maksPercobaan: 3 });
  assert.equal(r?.ok, true);
  assert.equal(panggilan, 2);
});

test('validasi teks dan angka menolak input kosong/aneh', () => {
  assert.equal(teks('  ', { nama: 'nama' }).ok, false);
  assert.equal(teks('Budi', { nama: 'nama', maks: 3 }).ok, false);
  assert.equal(angka('1.5', { nama: 'kuota' }).ok, false);
  assert.equal(angka('9', { nama: 'kuota', maks: 8 }).ok, false);
  assert.equal(angka('4', { nama: 'kuota', maks: 8 }).ok, true);
});

test('notifikasi RSVP: baru dikirim, berubah dikirim, sama persis tidak dikirim', () => {
  const baru = pesanUntukRsvp({ nama: 'Budi', sesi: 'Resepsi', sudahAda: false, jumlahLama: null }, { status: 'hadir', jumlah: 2 });
  assert.match(String(baru), /RSVP baru/);

  const ubah = pesanUntukRsvp({ nama: 'Budi', sesi: 'Resepsi', sudahAda: true, jumlahLama: 1 }, { status: 'hadir', jumlah: 2 });
  assert.match(String(ubah), /diubah/);

  const sama = pesanUntukRsvp({ nama: 'Budi', sesi: 'Resepsi', sudahAda: true, jumlahLama: 2 }, { status: 'hadir', jumlah: 2 });
  assert.equal(sama, null);
});
