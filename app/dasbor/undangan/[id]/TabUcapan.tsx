import type { Ucapan } from '@/lib/ucapan';
import { ubahUcapan } from './aksi';
import { Konfirmasi, TombolKirim } from '../../_ui/klien';
import { Kotak, Judul } from './ui';
import { waktuLengkap } from './format';

/* Tab "Ucapan": semua ucapan tamu, termasuk yang disembunyikan. Ucapan langsung tampil
   di halaman tamu; tombol di sini untuk menyembunyikan (mis. spam) atau menghapus. */
export default function TabUcapan({ id, ucapan }: { id: number; ucapan: Ucapan[] }) {
  const tampil = ucapan.filter((u) => !u.hidden).length;

  return (
    <Kotak>
      <Judul sub={`${tampil} tampil di undangan, ${ucapan.length - tampil} disembunyikan. Ucapan terbaru di atas.`}>
        Buku ucapan
      </Judul>

      {ucapan.length === 0 ? (
        <p style={{ fontSize: 13.5, color: '#8B98B0' }}>
          Belum ada ucapan. Ucapan tamu muncul di sini otomatis setelah undangan terbit.
        </p>
      ) : (
        <div style={{ display: 'grid', gap: 10 }}>
          {ucapan.map((u) => (
            <div
              key={u.id}
              style={{
                border: '1px solid #F0F1F6', borderRadius: 12, padding: 12,
                background: u.hidden ? '#FAFAFA' : '#fff',
                opacity: u.hidden ? 0.65 : 1,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, flexWrap: 'wrap' }}>
                <strong style={{ fontSize: 13.5 }}>{u.nama}</strong>
                <span style={{ fontSize: 11.5, color: '#8B98B0' }}>{waktuLengkap(u.dibuatPada)}</span>
                {u.hidden ? (
                  <span style={{ fontSize: 11, background: '#F0F1F6', color: '#55617A', padding: '2px 7px', borderRadius: 999 }}>
                    disembunyikan
                  </span>
                ) : null}
              </div>
              <p style={{ fontSize: 13.5, margin: '6px 0 10px', whiteSpace: 'pre-wrap', lineHeight: 1.6 }}>{u.pesan}</p>
              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                <form action={ubahUcapan.bind(null, id)}>
                  <input type="hidden" name="ucapanId" value={u.id} />
                  <input type="hidden" name="aksi" value={u.hidden ? 'tampilkan' : 'sembunyikan'} />
                  <TombolKirim kelas="ds-tombol-garis">{u.hidden ? 'Tampilkan' : 'Sembunyikan'}</TombolKirim>
                </form>
                <Konfirmasi
                  action={ubahUcapan.bind(null, id)}
                  label="Hapus permanen"
                  judul="Hapus ucapan ini?"
                  teks={`Ucapan dari ${u.nama} dihapus permanen dan tidak bisa dikembalikan.`}
                  labelYa="Hapus"
                  kelas="ds-tombol-bahaya"
                >
                  <input type="hidden" name="ucapanId" value={u.id} />
                  <input type="hidden" name="aksi" value="hapus" />
                </Konfirmasi>
              </div>
            </div>
          ))}
        </div>
      )}
    </Kotak>
  );
}
