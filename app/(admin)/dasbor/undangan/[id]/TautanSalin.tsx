'use client';

/* Kotak tautan yang seluruh isinya terpilih saat diklik — admin harus bisa menyalin
   tautan tamu utuh. Client component karena butuh onFocus/onClick. */
export default function TautanSalin({ nilai, label }: { nilai: string; label: string }) {
  return (
    <input
      readOnly
      value={nilai}
      aria-label={label}
      title={nilai}
      onFocus={(e) => e.currentTarget.select()}
      onClick={(e) => e.currentTarget.select()}
      style={{
        width: 220, padding: '5px 7px', fontSize: 11.5, borderRadius: 7,
        border: '1px solid #E4E0D6', background: '#FAFAFA', color: '#2C5FA8',
        fontFamily: 'ui-monospace, monospace',
      }}
    />
  );
}
