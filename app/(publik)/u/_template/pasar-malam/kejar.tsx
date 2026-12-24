/** Lampu tepi yang berkejaran: dua gambar garis putus bergantian terang. Tanpa kanvas, tanpa skrip. */
export default function Kejar({ bulat = false, sudut = 14, jarak = 19, kelas = '' }: { bulat?: boolean; sudut?: number; jarak?: number; kelas?: string }) {
  return (
    <span className={`pm-kejar ${kelas}`} aria-hidden="true">
      {[0, 1].map((k) => (
        <svg key={k}>
          {['pm-pendar', 'pm-inti'].map((c) => {
            const p = { className: c, strokeDasharray: `0 ${jarak * 2}`, strokeDashoffset: k * jarak };
            return bulat ? <ellipse key={c} cx="50%" cy="50%" rx="50%" ry="50%" {...p} /> : <rect key={c} width="100%" height="100%" rx={sudut} {...p} />;
          })}
        </svg>
      ))}
    </span>
  );
}
