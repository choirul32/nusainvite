/* Ikon garis tombol kecil, senada dengan ikon gunting di sampul. */
const JALUR = {
  peta: <><path d="M12 21s7-6.2 7-11.5a7 7 0 0 0-14 0C5 14.8 12 21 12 21Z" /><circle cx="12" cy="9.5" r="2.5" /></>,
  kalender: <><rect x="4" y="5.5" width="16" height="15" rx="2" /><path d="M4 10.5h16M8.5 3v4M15.5 3v4" /></>,
  siaran: <><rect x="3" y="7" width="18" height="12.5" rx="2" /><path d="m8.5 3 3.5 4 3.5-4M10.5 10.8v5l4-2.5Z" /></>,
};

export default function Ikon({ nama }: { nama: keyof typeof JALUR }) {
  return (
    <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {JALUR[nama]}
    </svg>
  );
}
