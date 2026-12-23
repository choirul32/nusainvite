'use client';

/* Tombol kembali ke ujung bawah adegan kolam, tempat lilin doa terlihat. */
export default function KeKolam({ kelas = '', children }: { kelas?: string; children: string }) {
  const pergi = () => {
    const t = document.getElementById('ts-taman');
    if (!t) return;
    window.scrollTo({ top: t.getBoundingClientRect().bottom + window.scrollY - window.innerHeight, behavior: 'instant' });
  };
  return <button className={`ts-tombol ${kelas}`} type="button" onClick={pergi}>{children}</button>;
}
