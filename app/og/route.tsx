import { ImageResponse } from 'next/og';

export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

/* Gambar Open Graph: dipakai saat tautan Nusainvite dibagikan. */
export function GET() {
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', background: '#14233B', padding: 72 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
          <div style={{ width: 56, height: 56, borderRadius: 14, border: '3px solid #F2A93B', display: 'flex' }} />
          <div style={{ color: '#F2A93B', fontSize: 22, letterSpacing: 6 }}>NUSAINVITE</div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <div style={{ color: '#fff', fontSize: 74, fontWeight: 700, lineHeight: 1.1 }}>Undangan yang terasa</div>
          <div style={{ color: '#F2A93B', fontSize: 74, fontWeight: 700, lineHeight: 1.1 }}>seperti naik pesawat.</div>
          <div style={{ color: '#C9D0E0', fontSize: 26, marginTop: 22 }}>Boarding pass per tamu · RSVP · check-in QR</div>
        </div>
        <div style={{ color: '#8B98B0', fontSize: 20 }}>Rp49.000 per acara · dikelola lewat Telegram</div>
      </div>
    ),
    size,
  );
}
