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
      className="h-9 w-full max-w-64 min-w-0 rounded-md border bg-muted/50 px-2 font-mono text-xs text-info outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
    />
  );
}
