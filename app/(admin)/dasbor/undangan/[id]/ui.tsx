
/* Komponen kecil yang dipakai beberapa tab dashboard. Gaya mengikuti style guide nusainvite
   (tinta #14233B, amber #F2A93B, kertas #FAF9F5) dan dibuat inline supaya tidak menambah CSS global.

   Modul ini BUKAN client component. Kalau ditandai 'use client', semua ekspornya menjadi
   client reference dan server component tidak bisa memanggil fungsi murni seperti `teks()`.
   Komponen yang butuh event handler punya berkas 'use client' sendiri. */

export const input: React.CSSProperties = {
  width: '100%', boxSizing: 'border-box', padding: '10px 11px', borderRadius: 10,
  border: '1.5px solid #C9D0E0', background: '#fff', fontSize: 14, color: '#14233B',
};
export const label: React.CSSProperties = { fontSize: 11.5, color: '#55617A', letterSpacing: '.05em', display: 'block', marginBottom: 4 };
export const tombol: React.CSSProperties = {
  background: '#F2A93B', color: '#14233B', border: 0, borderRadius: 10,
  padding: '11px 16px', fontWeight: 700, fontSize: 14, cursor: 'pointer',
};
export const tombolSekunder: React.CSSProperties = {
  background: '#fff', color: '#14233B', border: '1.5px solid #C9D0E0', borderRadius: 10,
  padding: '9px 14px', fontSize: 13, cursor: 'pointer',
};
/* Label checkbox hapus: area ketuk 44px. */
export const labelHapus: React.CSSProperties = {
  fontSize: 13, color: '#8A1F1F', display: 'flex', gap: 10, alignItems: 'center', minHeight: 44, cursor: 'pointer',
};
export const kotakCentang: React.CSSProperties = { width: 22, height: 22, flex: 'none', margin: 0 };
export const kartu: React.CSSProperties = { background: '#fff', border: '1px solid #E4E0D6', borderRadius: 14, padding: 18 };

export function Kotak({ children }: { children: React.ReactNode }) {
  return <div style={{ ...kartu, marginBottom: 14 }}>{children}</div>;
}

export function Judul({ children, sub }: { children: React.ReactNode; sub?: string }) {
  return (
    <div style={{ marginBottom: 14 }}>
      <h2 style={{ fontSize: 16, margin: 0 }}>{children}</h2>
      {sub ? <p style={{ fontSize: 12.5, color: '#8B98B0', margin: '4px 0 0' }}>{sub}</p> : null}
    </div>
  );
}
