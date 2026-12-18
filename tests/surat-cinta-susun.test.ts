import test from 'node:test';
import assert from 'node:assert/strict';
import { contohProps, tautanContoh } from '../app/(publik)/u/_template/contoh.ts';
import { susun } from '../app/(publik)/u/_template/surat-cinta/susun.ts';

/* susun() memetakan data dasbor ke data polos per bagian template Surat Cinta.
   Yang dikunci di sini: bagian kosong tidak dirender, tanpa tamu form hilang, dan pemetaan inti. */

test('data lengkap: semua bagian terisi dan dipetakan dari dasbor', () => {
  const p = contohProps();
  const d = susun({ ...p, acara: { ...p.acara, videoUrl: 'https://youtu.be/contoh' } });

  assert.equal(d.kop.nama1, 'Rani');
  assert.equal(d.kop.tamu, 'Budi Santoso');
  assert.equal(d.sampul.tamu, 'Budi Santoso');
  assert.equal(d.sampul.lencana, 'Meja 7 · Keluarga');
  assert.equal(d.simbol.inisial, 'R&D');
  assert.deepEqual(d.sampul.potret.map((x) => x.foto), [tautanContoh.foto('m1'), tautanContoh.foto('m2')]);

  assert.equal(d.kutipan.sumber, 'QS. Ar-Rum: 21');
  assert.ok(d.hitung, 'hitung mundur ada selama sesi masih di masa depan');
  assert.equal(d.hitung?.targetIso, p.sesi[0].mulai);

  assert.equal(d.mempelai[0].polaroid.catatan, 'Putri Bapak Sutrisno & Ibu Wati');
  assert.equal(d.mempelai[0].polaroid.ig, '@rani');
  assert.equal(d.mempelai[1].ig, 'dimas');

  assert.equal(d.waktu?.sesi.length, 2);
  assert.equal(d.waktu?.sesi[0].label, 'Sesi Pertama');
  assert.equal(d.waktu?.sesi[0].stempel, 'AKAD');
  assert.equal(d.waktu?.mapsUrl, 'https://maps.app.goo.gl/contoh');
  assert.equal(d.waktu?.liveUrl, 'https://youtube.com/contoh');

  assert.deepEqual(d.dresscode?.kain.map((k) => k.label), ['Batik', 'earth tone']);
  assert.equal(d.dresscode?.catatan.length, 2);
  assert.equal(d.kisah.length, 2);
  assert.equal(d.galeri?.foto.length, 3);
  assert.equal(d.galeri?.foto[1].src, tautanContoh.foto('galeri', 1));
  assert.equal(d.galeri?.foto[1].ket, 'Prewedding');
  assert.equal(d.galeri?.film?.url, 'https://youtu.be/contoh');

  assert.equal(d.rsvp?.tokenRsvp, p.aksiRsvp?.kunci);
  assert.equal(d.rsvp?.bisaRsvp, true);
  assert.equal(d.rsvp?.kuota, 2);
  assert.equal(d.rsvp?.sesi[0].jawaban?.status, 'hadir');
  assert.equal(d.rsvp?.sesi[1].jawaban, null);
  assert.equal(d.rsvp?.qrUrl, p.tamu?.qrUrl);

  assert.equal(d.amplop?.rekening?.nomor, '1234567890');
  assert.equal(d.amplop?.qris, tautanContoh.foto('qris'));
  assert.equal(d.amplop?.alamat, 'Jl. Melati No. 7, Bandung');
  assert.equal(d.ucapan?.daftar.length, 2);
  assert.equal(d.ucapan?.tokenUcapan, p.aksiUcapan?.kunci);
  assert.equal(d.penutup.kalimat, 'Terima kasih atas doa dan kehadiran Anda.');
  assert.deepEqual(d.penutup.turut, ['Keluarga Bapak Sutrisno', 'Keluarga Bapak Heri']);
});

test('tanpa tamu: form RSVP dan ucapan tidak punya token, nama cadangan dipakai', () => {
  const d = susun(contohProps({ tamu: false }));
  assert.equal(d.sampul.tamu, 'Tamu Undangan');
  assert.equal(d.sampul.lencana, null);
  assert.equal(d.rsvp?.tokenRsvp, null);
  assert.equal(d.rsvp?.namaTamu, null);
  assert.equal(d.rsvp?.bisaRsvp, false);
  assert.equal(d.rsvp?.qrUrl, null);
  assert.equal(d.ucapan?.tokenUcapan, null);
  assert.equal(d.ucapan?.daftar.length, 2, 'papan ucapan tetap tampil');
  assert.equal(d.penutup.ttd.tamu, '');
});

test('tanpa ucapan dan tanpa tamu: bagian ucapan tidak dirender', () => {
  assert.equal(susun(contohProps({ tamu: false, lengkap: false })).ucapan, null);
  assert.equal(susun(contohProps({ tamu: true, lengkap: false })).ucapan?.daftar.length, 0);
});

test('tanpa kisah, galeri, rekening: bagiannya kosong/null', () => {
  const p = contohProps({ lengkap: false });
  const d = susun({ ...p, acara: { ...p.acara, dresscode: '', protokol: '', parkir: '', quoteTeks: '', quoteSumber: '', quotePenutup: '' } });
  assert.deepEqual(d.kisah, []);
  assert.equal(d.galeri, null);
  assert.equal(d.amplop, null);
  assert.equal(d.dresscode, null);
  assert.match(d.kutipan.teks, /arah yang sama/, 'kutipan cadangan dari demo');
  assert.equal(d.kutipan.sumber, 'Antoine de Saint-Exupéry');
  assert.match(d.penutup.kalimat, /kehormatan/);
});

test('galeri tanpa foto tetap muncul bila ada film', () => {
  const p = contohProps({ lengkap: false });
  const d = susun({ ...p, acara: { ...p.acara, videoUrl: 'https://youtu.be/x' } });
  assert.deepEqual(d.galeri?.foto, []);
  assert.equal(d.galeri?.film?.url, 'https://youtu.be/x');
});

test('amplop hanya dengan alamat kado, atau hanya QRIS, tetap tampil', () => {
  const p = contohProps({ lengkap: false });
  assert.equal(susun({ ...p, acara: { ...p.acara, kadoAlamat: 'Jl. Kado 1' } }).amplop?.alamat, 'Jl. Kado 1');
  assert.ok(susun({ ...p, acara: { ...p.acara, qrisPath: 'q.jpg' } }).amplop?.qris);
});

test('semua sesi sudah lewat: hitung mundur disembunyikan', () => {
  const p = contohProps();
  const lewat = p.sesi.map((s) => ({ ...s, mulai: '2020-01-01T08:00:00+07:00' }));
  const d = susun({ ...p, sesi: lewat });
  assert.equal(d.hitung, null);
  assert.equal(d.waktu?.sesi.length, 2, 'kartu pos tetap ada');
});

test('tanpa foto mempelai: potret null (stiker inisial)', () => {
  const p = contohProps();
  const d = susun({ ...p, acara: { ...p.acara, fotoMempelai1: '', fotoMempelai2: '' } });
  assert.deepEqual(d.sampul.potret.map((x) => x.foto), [null, null]);
  assert.equal(d.mempelai[0].polaroid.foto, null);
});

test('tanpa sesi: waktu, hitung, dan rsvp tidak dirender', () => {
  const d = susun({ ...contohProps(), sesi: [] });
  assert.equal(d.waktu, null);
  assert.equal(d.hitung, null);
  assert.equal(d.rsvp, null);
  assert.equal(d.kop.tanggal, '');
});
