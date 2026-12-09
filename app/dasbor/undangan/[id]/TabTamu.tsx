import { setMeja } from './aksi';
import TombolProses from '../../../_komponen/TombolProses';
import { input, label, tombol, Kotak, Judul } from './ui';
import TautanSalin from './TautanSalin';
import { tautanNama, tautanTamu } from '@/lib/tautan-tamu';

type Tamu = {
  id: string;
  nama: string;
  kategori: string;
  kuota: number;
  nomorMeja: string;
  token: string;
  dibukaPada: string | null;
};

/* Tab "Tamu": daftar tamu + nomor meja + tautan personal.
   Tambah tamu lewat form di tab ini; impor CSV menyusul di fase 1.6 bersama penerbitan. */
export default function TabTamu({ id, tamu, dasarUrl, slug, pengingat }: {
  id: number;
  tamu: Tamu[];
  dasarUrl: string;
  slug: string | null;
  pengingat?: { jumlah: number; teks: string; boleh: boolean; bolehPada: string | null };
}) {
  return (
    <>
      <Kotak>
        <Judul sub="Tautan nama mudah diingat dan cukup untuk RSVP serta ucapan. Tautan token di bawahnya khusus QR/check-in.">
          Daftar tamu ({tamu.length})
        </Judul>

        {tamu.length === 0 ? (
          <p style={{ fontSize: 13.5, color: '#8B98B0' }}>Belum ada tamu di undangan ini.</p>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13.5 }}>
              <thead>
                <tr style={{ background: '#F6F7FB', textAlign: 'left' }}>
                  {['Nama', 'Kategori', 'Kuota', 'Meja', 'Tautan', 'Dibuka'].map((h) => (
                    <th key={h} style={{ padding: '9px 10px', fontSize: 10.5, letterSpacing: '.07em', color: '#55617A' }}>
                      {h.toUpperCase()}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {tamu.map((t) => (
                  <tr key={t.id} style={{ borderTop: '1px solid #F0F1F6' }}>
                    <td style={{ padding: '9px 10px', fontWeight: 600 }}>{t.nama}</td>
                    <td style={{ padding: '9px 10px', color: '#55617A' }}>{t.kategori || '—'}</td>
                    <td style={{ padding: '9px 10px', fontVariantNumeric: 'tabular-nums' }}>{t.kuota}</td>
                    <td style={{ padding: '9px 10px' }}>
                      <form action={setMeja.bind(null, id)} style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                        <input type="hidden" name="tamuId" value={t.id} />
                        <input
                          name="nomorMeja"
                          defaultValue={t.nomorMeja}
                          maxLength={20}
                          placeholder="Meja 7"
                          aria-label={`Nomor meja ${t.nama}`}
                          style={{ ...input, width: 110, padding: '6px 8px', fontSize: 13 }}
                        />
                        <TombolProses
                          gaya={{ background: '#fff', border: '1px solid #C9D0E0', borderRadius: 8, padding: '5px 9px', fontSize: 12 }}
                          teksProses="…"
                        >
                          OK
                        </TombolProses>
                      </form>
                    </td>
                    <td style={{ padding: '9px 10px' }}>
                      {/* Tautan penuh, bukan potongan: admin harus bisa menyalinnya untuk dikirim
                          ke tamu. Proyek lama tanpa slug tetap memakai /u/<token>. */}
                      {slug ? (
                        <>
                          <TautanSalin nilai={tautanNama(dasarUrl, slug, t.nama)!} label={`Tautan nama ${t.nama}`} />
                          <div style={{ fontSize: 10, color: '#8B98B0', margin: '5px 0 0' }}>QR / check-in</div>
                          <TautanSalin nilai={tautanTamu(dasarUrl, slug, t.token)} label={`Tautan token ${t.nama}`} />
                        </>
                      ) : (
                        <TautanSalin nilai={tautanTamu(dasarUrl, slug, t.token)} label={`Tautan undangan ${t.nama}`} />
                      )}
                    </td>
                    <td style={{ padding: '9px 10px', color: t.dibukaPada ? '#1B7A4B' : '#8B98B0', fontSize: 12 }}>
                      {t.dibukaPada ? 'sudah' : 'belum'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Kotak>

      <Kotak>
        <Judul sub="Kategori hanya untuk pengelompokan dan rekap. Semua tamu melihat semua sesi.">
          Tambah tamu
        </Judul>
        <form action={`/dasbor/undangan/${id}/tamu`} method="post" style={{ display: 'grid', gap: 10 }}>
          <div style={{ display: 'grid', gridTemplateColumns: '2fr 1.2fr 90px 1fr', gap: 10 }}>
            <div>
              <label htmlFor="nama" style={label}>NAMA TAMU</label>
              <input id="nama" name="nama" required maxLength={120} placeholder="Budi Santoso" style={input} />
            </div>
            <div>
              <label htmlFor="kategori" style={label}>KATEGORI</label>
              <input id="kategori" name="kategori" maxLength={60} placeholder="Keluarga" style={input} />
            </div>
            <div>
              <label htmlFor="kuota" style={label}>KUOTA</label>
              <input id="kuota" name="kuota" type="number" min={1} max={20} defaultValue={2} style={input} />
            </div>
            <div>
              <label htmlFor="nomorMeja" style={label}>NOMOR MEJA</label>
              <input id="nomorMeja" name="nomorMeja" maxLength={20} placeholder="Meja 7" style={input} />
            </div>
          </div>
          <div>
            <button type="submit" style={tombol}>Tambah tamu</button>
          </div>
        </form>
      </Kotak>

      <Kotak>
        <Judul sub="Salin pesan, kirim lewat WhatsApp ke tamu yang belum menjawab. Tiap tamu punya tautan sendiri.">
          Pengingat tamu{pengingat ? ` (${pengingat.jumlah} belum menjawab)` : ''}
        </Judul>
        {!pengingat || pengingat.jumlah === 0 ? (
          <p style={{ fontSize: 13, color: '#8B98B0' }}>Semua tamu sudah menjawab RSVP. Tidak ada yang perlu diingatkan.</p>
        ) : (
          <>
            <textarea readOnly value={pengingat.teks} rows={6} style={{ ...input, fontFamily: 'ui-monospace, monospace', fontSize: 12 }} />
            <form method="post" action={`/dasbor/undangan/${id}/pengingat`} style={{ marginTop: 8 }}>
              <input type="hidden" name="jumlah" value={pengingat.jumlah} />
              <button type="submit" disabled={!pengingat.boleh} style={{ ...tombol, background: '#fff', color: '#14233B', border: '1.5px solid #C9D0E0', padding: '8px 12px', fontSize: 13, cursor: pengingat.boleh ? 'pointer' : 'default', opacity: pengingat.boleh ? 1 : .55 }}>
                {pengingat.boleh ? 'Tandai sudah diingatkan' : `Sudah diingatkan${pengingat.bolehPada ? ` · bisa lagi ${pengingat.bolehPada}` : ''}`}
              </button>
            </form>
          </>
        )}
      </Kotak>
    </>
  );
}
