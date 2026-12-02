import test from 'node:test';
import assert from 'node:assert/strict';
import { validasiUnggahan, namaBerkasBaru, pathSimpan, BATAS_UNGGah_BYTE } from '../lib/unggah.ts';

const MB = 1024 * 1024;

test('menerima JPG, PNG, dan WebP di bawah batas', () => {
  for (const [tipe, ext] of [['image/jpeg', 'jpg'], ['image/png', 'png'], ['image/webp', 'webp']] as const) {
    const h = validasiUnggahan({ tipe, ukuran: 2 * MB, nama: 'foto.jpg' });
    assert.equal(h.ok, true);
    if (h.ok) {
      assert.equal(h.ekstensi, ext);
      assert.equal(h.tipe, tipe);
    }
  }
});

test('menerima tipe dengan parameter charset', () => {
  const h = validasiUnggahan({ tipe: 'image/png; charset=binary', ukuran: 1000, nama: 'a.png' });
  assert.equal(h.ok, true);
});

test('menolak berkas kosong, terlalu besar, dan tipe bukan gambar', () => {
  const kosong = validasiUnggahan({ tipe: 'image/png', ukuran: 0, nama: 'a.png' });
  assert.equal(kosong.ok, false);

  const besar = validasiUnggahan({ tipe: 'image/png', ukuran: BATAS_UNGGah_BYTE + 1, nama: 'a.png' });
  assert.equal(besar.ok, false);
  if (!besar.ok) assert.match(besar.alasan, /5 MB/);

  const pdf = validasiUnggahan({ tipe: 'application/pdf', ukuran: 1000, nama: 'a.pdf' });
  assert.equal(pdf.ok, false);
  if (!pdf.ok) assert.match(pdf.alasan, /JPG|PNG|WebP/);

  const tanpaNama = validasiUnggahan({ tipe: 'image/png', ukuran: 1000, nama: '   ' });
  assert.equal(tanpaNama.ok, false);
});

test('ekstensi diambil dari MIME, bukan dari nama berkas berbahaya', () => {
  const h = validasiUnggahan({ tipe: 'image/png', ukuran: 1000, nama: 'foto.php' });
  assert.equal(h.ok, true);
  if (h.ok) {
    const nama = namaBerkasBaru(h.ekstensi, () => 'acak-1');
    assert.equal(nama, 'acak-1.png');
    assert.ok(!nama.includes('php'));
  }
});

test('nama berkas acak memakai UUID dan path dikelompokkan per acara', () => {
  const nama = namaBerkasBaru('webp');
  assert.match(nama, /^[0-9a-f-]{36}\.webp$/);
  assert.equal(pathSimpan(7, nama), `7/${nama}`);

  // ekstensi aneh dibersihkan, tidak bisa menyelipkan path atau karakter shell
  const aneh = namaBerkasBaru('../../etc/passwd');
  assert.match(aneh, /^[0-9a-f-]{36}\.[a-z0-9]{0,5}$/);
  assert.ok(!aneh.includes('/'));
  assert.ok(!aneh.includes('..'));
});
