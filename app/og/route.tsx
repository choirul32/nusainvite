import { ImageResponse } from 'next/og';

export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

/* Gambar Open Graph: dipakai saat tautan dibagikan (WhatsApp, Telegram, X, dll).

   Tanpa parameter    → kartu umum Nusainvite.
   ?nama=A%20%26%20B   → kartu undangan: nama pasangan besar, tanggal di bawahnya.
   ?tanggal=...       → teks tanggal yang sudah diformat pemanggil (mis. "Sab, 20 Feb 2027").
   ?label=...         → label kecil di kanan atas (mis. nama template).

   Semua masukan dibersihkan ke teks biasa; jangan pernah menaruh HTML dari query di sini. */

const bersih = (v: string | null, maks: number) =>
  (v || '').replace(/\s+/g, ' ').trim().slice(0, maks);

export function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const nama = bersih(searchParams.get('nama'), 60);
  const tanggal = bersih(searchParams.get('tanggal'), 40);
  const label = bersih(searchParams.get('label'), 40);

  const kartu = nama ? (
    <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', background: '#14233B', padding: 72 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
        <div style={{ width: 56, height: 56, borderRadius: 14, border: '3px solid #F2A93B', display: 'flex' }} />
        <div style={{ color: '#F2A93B', fontSize: 22, letterSpacing: 6 }}>NUSAINVITE</div>
        {label ? (
          <div style={{ marginLeft: 'auto', color: '#8B98B0', fontSize: 20, letterSpacing: 3 }}>{label.toUpperCase()}</div>
        ) : null}
      </div>
      <div style={{ display: 'flex', flexDirection: 'column' }}>
        <div style={{ color: '#8B98B0', fontSize: 24, letterSpacing: 5 }}>UNDANGAN PERNIKAHAN</div>
        <div style={{ color: '#fff', fontSize: nama.length > 26 ? 64 : 84, fontWeight: 700, lineHeight: 1.08, marginTop: 18 }}>{nama}</div>
        {tanggal ? <div style={{ color: '#F2A93B', fontSize: 32, marginTop: 20 }}>{tanggal}</div> : null}
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between', color: '#8B98B0', fontSize: 20 }}>
        <span>RSVP · check-in QR</span>
        <span>dibuka dari HP tamu</span>
      </div>
    </div>
  ) : (
    <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', background: '#14233B', padding: 72 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
        <div style={{ width: 56, height: 56, borderRadius: 14, border: '3px solid #F2A93B', display: 'flex' }} />
        <div style={{ color: '#F2A93B', fontSize: 22, letterSpacing: 6 }}>NUSAINVITE</div>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column' }}>
        <div style={{ color: '#fff', fontSize: 72, fontWeight: 700, lineHeight: 1.1 }}>Undangan pernikahan</div>
        <div style={{ color: '#F2A93B', fontSize: 72, fontWeight: 700, lineHeight: 1.1 }}>yang tidak perlu dicetak.</div>
        <div style={{ color: '#C9D0E0', fontSize: 26, marginTop: 22 }}>RSVP tamu · check-in QR · dikelola lewat Telegram</div>
      </div>
      <div style={{ color: '#8B98B0', fontSize: 20 }}>Mulai Rp49.000 · satu tautan untuk semua tamu</div>
    </div>
  );

  return new ImageResponse(kartu, {
    ...size,
    headers: { 'Cache-Control': 'public, max-age=86400, s-maxage=604800, immutable' },
  });
}
