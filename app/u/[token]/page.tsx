import { notFound } from 'next/navigation';
import { ambilUndangan } from '@/lib/undangan';
import { getDb, dbSiap } from '@/lib/db';

export const dynamic = 'force-dynamic';

export default async function HalamanTamu({
  params, searchParams,
}: { params: Promise<{ token: string }>; searchParams: Promise<{ rsvp?: string }> }) {
  const { token } = await params;
  const { rsvp: statusRsvp } = await searchParams;
  if (!/^[A-Za-z0-9_-]{32,64}$/.test(token)) notFound();

  if (!dbSiap()) {
    return <Pesan judul="Undangan belum terbit" isi="Server belum terhubung ke database." />;
  }

  const u = await ambilUndangan(await getDb(), token);
  if (!u) return <Pesan judul="Undangan belum terbit" isi="Panitia belum menerbitkan undangan ini, atau link sudah tidak berlaku." />;

  const hadir = Object.values(u.rsvp).some((r) => r.status === 'hadir');
  const kadaluarsa = u.acara.batasRsvp ? new Date(u.acara.batasRsvp) < new Date() : false;

  return (
    <main style={{ maxWidth: 430, margin: '0 auto', padding: '22px 16px 40px' }}>
      <div style={{ background: '#fff', border: '1px solid #C9D0E0', borderRadius: 16, overflow: 'hidden', boxShadow: '0 14px 32px -26px rgba(20,35,59,.6)' }}>
        <div style={{ background: '#14233B', color: '#fff', padding: '18px 20px' }}>
          <div style={{ fontSize: 10, letterSpacing: '.14em', opacity: .8 }}>BOARDING PASS · {u.acara.nama1.toUpperCase()} &amp; {u.acara.nama2.toUpperCase()}</div>
          <div style={{ fontSize: 22, fontWeight: 700, marginTop: 6 }}>
            {u.acara.nama1} &amp; {u.acara.nama2}
          </div>
        </div>

        <div style={{ padding: '18px 20px' }}>
          <div style={{ fontSize: 10, letterSpacing: '.12em', color: '#55617A' }}>KEPADA PENUMPANG TERHORMAT</div>
          <div style={{ fontSize: 19, fontWeight: 700, margin: '4px 0 14px' }}>{u.guest.nama}</div>

          {u.sesi.map((s) => (
            <div key={s.id} style={{ borderTop: '1px dashed #C9D0E0', paddingTop: 12, marginTop: 12 }}>
              <div style={{ fontSize: 10, letterSpacing: '.12em', color: '#55617A' }}>{s.nama.toUpperCase()}</div>
              <div style={{ fontSize: 13, marginTop: 3 }}>{formatWaktu(s.mulai, s.zona)}</div>
              <div style={{ fontSize: 12, color: '#55617A' }}>{s.lokasi || 'Lokasi menyusul'}</div>
            </div>
          ))}

          <div style={{ marginTop: 16, background: '#F4F1EA', borderRadius: 12, padding: '12px 14px', fontSize: 12 }}>
            <div>Kuota kamu: <b>{u.guest.kuota} orang</b></div>
            {u.acara.batasRsvp && <div style={{ color: '#55617A', marginTop: 3 }}>Ubah RSVP sampai {formatWaktu(u.acara.batasRsvp, 'Asia/Jakarta')}</div>}
          </div>

          {statusRsvp === 'ok' && <div style={{ marginTop: 10, background: '#D5EBDD', color: '#14563A', padding: '9px 12px', borderRadius: 10, fontSize: 12 }}>RSVP tersimpan. Terima kasih!</div>}
          {statusRsvp && statusRsvp !== 'ok' && <div style={{ marginTop: 10, background: '#F6DAD3', color: '#B4533C', padding: '9px 12px', borderRadius: 10, fontSize: 12 }}>{decodeURIComponent(statusRsvp)}</div>}

          {!kadaluarsa ? (
            <form action="/api/rsvp" method="post" style={{ marginTop: 14 }}>
              <input type="hidden" name="token" value={token} />
              {u.sesi.map((s) => {
                const r = u.rsvp[s.id];
                return (
                  <fieldset key={s.id} style={{ border: '1px solid #C9D0E0', borderRadius: 12, padding: '10px 12px', margin: '0 0 10px' }}>
                    <legend style={{ fontSize: 11, padding: '0 6px', color: '#55617A' }}>{s.nama}</legend>
                    <input type="hidden" name={`session_${s.id}`} value={s.id} />
                    <label style={{ display: 'flex', gap: 8, fontSize: 13, padding: '4px 0' }}>
                      <input type="radio" name={`status_${s.id}`} value="hadir" defaultChecked={r?.status === 'hadir'} /> Hadir
                    </label>
                    <label style={{ display: 'flex', gap: 8, fontSize: 13, padding: '4px 0' }}>
                      <input type="radio" name={`status_${s.id}`} value="tidak" defaultChecked={r?.status === 'tidak'} /> Tidak bisa hadir
                    </label>
                    <label style={{ display: 'flex', gap: 8, fontSize: 12, padding: '6px 0 2px', color: '#55617A', alignItems: 'center' }}>
                      Jumlah orang
                      <select name={`jumlah_${s.id}`} defaultValue={String(r?.jumlah ?? Math.min(2, u.guest.kuota))} style={{ padding: '6px 8px', borderRadius: 8, border: '1px solid #C9D0E0' }}>
                        {Array.from({ length: u.guest.kuota }, (_, i) => i + 1).map((n) => <option key={n} value={n}>{n}</option>)}
                      </select>
                    </label>
                  </fieldset>
                );
              })}
              <button type="submit" style={{ width: '100%', background: '#14233B', color: '#fff', border: 0, borderRadius: 10, padding: '13px 16px', fontSize: 14, fontWeight: 700 }}>
                Kirim RSVP
              </button>
            </form>
          ) : (
            <div style={{ marginTop: 12, background: '#FCEBC9', borderRadius: 10, padding: '10px 12px', fontSize: 12 }}>Batas ubah RSVP sudah lewat. Hubungi panitia untuk perubahan.</div>
          )}

          {hadir && u.guest.qrToken && (
            <div style={{ marginTop: 18, textAlign: 'center', borderTop: '1px dashed #C9D0E0', paddingTop: 16 }}>
              <div style={{ fontSize: 10, letterSpacing: '.12em', color: '#55617A' }}>BOARDING PASS · TUNJUKKAN SAAT MASUK</div>
              {/* QR dibuat server-side, tidak memuat data pribadi */}
              <img src={`/u/${token}/qr`} alt="QR boarding pass" width={180} height={180} style={{ margin: '10px auto 6px' }} />
              <div style={{ fontSize: 11, color: '#55617A' }}>Satu tamu hanya bisa check-in satu kali per sesi.</div>
            </div>
          )}

          <p style={{ fontSize: 11, color: '#55617A', lineHeight: 1.6, marginTop: 16 }}>
            Data RSVP kamu hanya dipakai untuk acara ini dan bisa diminta dihapus.
          </p>
        </div>
      </div>
      <footer style={{ marginTop: 22, textAlign: 'center', fontSize: 11, color: '#55617A', lineHeight: 1.7 }}>
        Data kamu dipakai hanya untuk undangan dan check-in.{' '}
        <a href="/privasi" style={{ color: '#55617A' }}>Kebijakan privasi</a>
      </footer>
    </main>
  );
}

function formatWaktu(iso: string, zona: string) {
  try {
    return new Intl.DateTimeFormat('id-ID', {
      weekday: 'short', day: 'numeric', month: 'short', year: 'numeric',
      hour: '2-digit', minute: '2-digit', timeZone: zona || 'Asia/Jakarta',
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

function Pesan({ judul, isi }: { judul: string; isi: string }) {
  return (
    <main style={{ maxWidth: 420, margin: '0 auto', padding: '40px 18px' }}>
      <h1 style={{ fontSize: 22 }}>{judul}</h1>
      <p style={{ color: '#55617A', lineHeight: 1.6 }}>{isi}</p>
      <footer style={{ marginTop: 22, textAlign: 'center', fontSize: 11, color: '#55617A', lineHeight: 1.7 }}>
        Data kamu dipakai hanya untuk undangan dan check-in.{' '}
        <a href="/privasi" style={{ color: '#55617A' }}>Kebijakan privasi</a>
      </footer>
    </main>
  );
}
